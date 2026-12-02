#!/usr/bin/env python3
import hashlib
import json
import os
import secrets
import time
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlencode, urlsplit
from urllib.request import Request, urlopen

ORIGIN = 'https://huluxiaohuowa.cn'
ROUTE = '/api/wechat-share-signature'
API = 'https://api.weixin.qq.com'
config = json.loads((Path(os.environ['CREDENTIALS_DIRECTORY']) / 'wechat.json').read_text())
app_id = config['AppID'].strip()
app_secret = config['AppSecret'].strip()
ticket = ''
expires = 0
retry_at = 0


def request_wechat(path, data=None):
    request = Request(API + path, data=data, headers={'Content-Type': 'application/json'})
    with urlopen(request, timeout=5) as response:
        return json.load(response)


def get_ticket():
    global ticket, expires, retry_at
    now = time.monotonic()
    if now < expires:
        return ticket
    if now < retry_at:
        return None
    retry_at = now + 30
    try:
        payload = json.dumps({'grant_type': 'client_credential', 'appid': app_id,
                              'secret': app_secret, 'force_refresh': False}).encode()
        token_response = request_wechat('/cgi-bin/stable_token', payload)
        token = token_response.get('access_token')
        if not token:
            print('WeChat token error:', token_response.get('errcode'), flush=True)
            return None
        query = urlencode({'access_token': token, 'type': 'jsapi'})
        ticket_response = request_wechat('/cgi-bin/ticket/getticket?' + query)
        ticket = ticket_response.get('ticket')
        if not ticket:
            print('WeChat ticket error:', ticket_response.get('errcode'), flush=True)
            return None
        expires = now + max(0, int(ticket_response['expires_in']) - 120)
        return ticket
    except (OSError, ValueError, KeyError):
        print('WeChat API request failed', flush=True)
        return None


class ShareHandler(BaseHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def reply(self, status, payload):
        body = json.dumps(payload).encode()
        self.send_response(status)
        self.send_header('Access-Control-Allow-Origin', ORIGIN)
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        try:
            request = urlsplit(self.path)
            params = parse_qs(request.query, max_num_fields=2)
            [page] = params.get('url', [])
            url = urlsplit(page)
        except ValueError:
            return self.reply(400, {'error': 'invalid_url'})
        if (request.path != ROUTE or len(page) > 2048 or '#' in page or
                (url.scheme, url.netloc, url.path) != ('https', 'huluxiaohuowa.cn', '/')):
            return self.reply(400, {'error': 'invalid_url'})
        jsapi_ticket = get_ticket()
        if not jsapi_ticket:
            return self.reply(503, {'error': 'ticket_unavailable'})
        nonce = secrets.token_hex(16)
        timestamp = int(time.time())
        value = f'jsapi_ticket={jsapi_ticket}&noncestr={nonce}&timestamp={timestamp}&url={page}'
        signature = hashlib.sha1(value.encode()).hexdigest()
        self.reply(200, {'appId': app_id, 'timestamp': timestamp, 'nonceStr': nonce, 'signature': signature})


if __name__ == '__main__':
    HTTPServer(('127.0.0.1', 19481), ShareHandler).serve_forever()
