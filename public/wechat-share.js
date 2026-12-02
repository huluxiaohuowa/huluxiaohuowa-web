const homepage = 'https://huluxiaohuowa.cn/';
const signer = 'https://knock.huluxiaohuowa.cn/api/wechat-share-signature';
const sdkUrl = 'https://res.wx.qq.com/open/js/jweixin-1.6.0.js';

if (/MicroMessenger/i.test(navigator.userAgent) && location.origin === new URL(homepage).origin) {
  const diagnostic = new URLSearchParams(location.search).has('wechat-share-debug');
  const report = message => {
    if (!diagnostic) return;
    let status = document.querySelector('#wechat-share-status');
    if (!status) {
      status = document.createElement('output');
      status.id = 'wechat-share-status';
      status.style.cssText = 'position:fixed;bottom:0;left:0;z-index:1000;background:#fff;color:#222;padding:12px';
      document.body.append(status);
    }
    status.textContent = message;
  };
  const sdk = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = sdkUrl;
    script.onload = resolve;
    script.onerror = () => reject(new Error('微信 SDK 加载失败'));
    document.head.append(script);
  });
  const config = fetch(signer + '?' + new URLSearchParams({ url: location.href.split('#')[0] }))
    .then(response => {
      if (!response.ok) throw new Error('微信签名请求失败（' + response.status + '）');
      return response.json();
    });

  Promise.all([sdk, config]).then(([, signature]) => {
    const wx = window.wx;
    if (!wx) throw new Error('微信 SDK 不可用');
    wx.error(error => report(error.errMsg || '微信签名校验失败'));
    wx.ready(() => {
      const card = {
        title: 'huluxiaohuowa | 个人应用与研究',
        desc: '查看个人开发的 App、最新下载和计算药物研发相关研究。',
        link: homepage,
        imgUrl: homepage + 'assets/gourd.png',
      };
      const registerLegacyShare = error => {
        const modernResult = error?.errMsg || '新版接口不可用';
        if (typeof wx.onMenuShareAppMessage !== 'function') {
          report(`${modernResult}。当前微信客户端没有旧版分享接口。`);
          return;
        }
        report('已尝试注册旧版分享接口。请点右上角「发送给朋友」，查看收到的消息。');
        wx.onMenuShareAppMessage({
          ...card,
          type: 'link',
          success: () => report('旧版接口返回发送成功，请查看收到的是卡片还是文字。'),
          fail: legacyError => report(`${modernResult}。旧版接口：${legacyError.errMsg || '调用失败'}`),
        });
      };
      if (typeof wx.updateAppMessageShareData !== 'function') {
        registerLegacyShare();
        return;
      }
      wx.updateAppMessageShareData({
        ...card,
        success: () => report('微信分享数据设置成功，请点右上角「发送给朋友」。'),
        fail: registerLegacyShare,
      });
    });
    wx.config({ ...signature, jsApiList: ['updateAppMessageShareData', 'onMenuShareAppMessage'] });
  }).catch(error => report(error.message));
}
