# 设备框素材来源

本目录素材复制自 [pixelsign/html5-device-mockups](https://github.com/pixelsign/html5-device-mockups)，对应提交 `f65b4f401f55bc4bd6f9b15f3c2dd661eaa36aef`，项目采用 MIT License，许可全文见 `LICENSE-html5-device-mockups.txt`。

| 文件 | 对应设备 | 上游路径 |
| --- | --- | --- |
| `macbook-pro-14.svg` | MacBook Pro 14 英寸（M6，2026） | `device-mockups/MacBookPro14M6/landscape_space-black.svg` |
| `surface-laptop-14.svg` | Surface Laptop 13.8 英寸（第 8 版，2026） | `device-mockups/SurfaceLaptop138Gen8/landscape_platinum.svg` |
| `iphone-18-pro.svg` | iPhone 18 Pro（2026） | `device-mockups/iPhone18Pro/portrait_black.svg` |
| `galaxy-s25-ultra.svg` | Galaxy S25 Ultra | `device-mockups/galaxyS25Ultra/portrait_titanium-black.svg` |

同名 `-mask.svg` 为上游的屏幕开孔遮罩。设备造型、金属渐变、按键和摄像头均由上游素材提供，`framed.js` 只负责把壁纸与截图放进屏幕，屏幕圆角和挖孔尺寸写在 `framedDevices` 的 `aperture` 里（数值取自上游遮罩）。MacBook Pro 已改为 `framed.js` 直接绘制，不再使用本目录的 `macbook-pro-14.svg`。
