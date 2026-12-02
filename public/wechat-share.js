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
      wx.updateAppMessageShareData({
        title: 'huluxiaohuowa | 个人应用与研究',
        desc: '查看个人开发的 App、最新下载和计算药物研发相关研究。',
        link: homepage,
        imgUrl: homepage + 'assets/gourd.png',
        success: () => report('微信分享数据设置成功，请点右上角「发送给朋友」。'),
        fail: error => report(error.errMsg || '微信分享数据设置失败'),
      });
    });
    wx.config({ ...signature, jsApiList: ['updateAppMessageShareData'] });
  }).catch(error => report(error.message));
}
