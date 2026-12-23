# 官网版设备框来源

素材取自各品牌官网公开产品页的产品图，抠图后把屏幕区域挖成透明。版权归各品牌所有。

| 文件 | 来源 |
| --- | --- |
| `macbook-pro-black.webp` | Apple 商店 MacBook Pro 购买页，14 英寸深空黑；右半边由左半边镜像 |
| `macbook-pro-silver.webp` | 同一张图里的 16 英寸银色；左半边由右半边镜像，被遮挡的底座中段与开盖凹槽为补绘 |
| `iphone-18-pro-black.webp` | Apple 商店 iPhone 18 Pro 购买页；手指遮挡的边框用同机身干净段补齐 |
| `galaxy-s26-ultra.webp` | 由 `samsung-galaxy-s26-ultra-frame.png` 挖空屏幕得到；左下角的 S Pen 笔帽用右下角镜像盖掉 |
| `surface-laptop-platinum.webp`、`surface-laptop-black.webp` | Microsoft 官网 Surface Laptop 产品页 |

屏幕位置写在 `framed.js` 的 `framedOfficialDevice(...)` 里，单位是图片像素。
