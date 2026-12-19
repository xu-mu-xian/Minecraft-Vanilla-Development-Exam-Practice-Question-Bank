---
id: worldgen-003
chapter: world-generation
author: 徐木弦
type: single
order: 3
shuffleOptions: false
---

在结构方块的加载模式中与应用旋转 `180`、翻转 `↑↓` 变换后结构的位置、方向一致的变换是

## 选项

- 不作任何变换
- 旋转 `270`、翻转 `←→`
- 旋转 `0`、翻转 `←→` {correct}
- 旋转 `90`、不翻转

## 解析

比较两个变换是否相同，不妨可以比较这两种变换使用的变换矩阵是否相同。现仅考虑 $xOz$ 方向上的变换。记住结构方块上的旋转均为沿 $y$ 轴负方向俯视的顺时针旋转，`←→` 是以 $x$ 轴为对称轴进行镜像，`↑↓` 是以 $z$ 轴为对称轴进行镜像。且镜像变换一定在前，旋转变换一定在后。

记结构上一点相对于变换原点的坐标为 $(x,z)$，`↑↓` 变换改变的是 $x$ 坐标的符号，易得其变换矩阵 $\begin{pmatrix}-1&0\\0&1\end{pmatrix}$；`←→` 变换改变的是 $z$ 坐标的符号，易得其变换矩阵 $\begin{pmatrix}1&0\\0&-1\end{pmatrix}$。

接下来计算旋转变换的矩阵，设旋转角度为 $\theta$，旋转矩阵为 $\begin{pmatrix}\cos\theta&-\sin\theta\\\sin\theta&\cos\theta\end{pmatrix}$，不旋转的矩阵为 $\mathbf{E}$，旋转 `90` 的矩阵为 $\begin{pmatrix}0&-1\\1&0\end{pmatrix}$，旋转 `180` 的矩阵为 $\begin{pmatrix}-1&0\\0&-1\end{pmatrix}$，旋转 `270` 的矩阵为 $\begin{pmatrix}0&1\\-1&0\end{pmatrix}$。

因此旋转 `180`、翻转 `↑↓` 变换使用的矩阵为 $\begin{pmatrix}-1&0\\0&-1\end{pmatrix}\begin{pmatrix}-1&0\\0&1\end{pmatrix}=\begin{pmatrix}1&0\\0&-1\end{pmatrix}$。考查四个选项：不作任何变换使用的矩阵为 $\mathbf{E}$；旋转 `270`，翻转 `←→` 使用的矩阵 $\begin{pmatrix}0&-1\\1&0\end{pmatrix}\begin{pmatrix}1&0\\0&-1\end{pmatrix}=\begin{pmatrix}0&1\\1&0\end{pmatrix}$；旋转 `0`，翻转 `←→` 使用的矩阵为 $\begin{pmatrix}1&0\\0&-1\end{pmatrix}$；旋转 `90`、不翻转使用的矩阵为 $\begin{pmatrix}0&-1\\1&0\end{pmatrix}$。C项的矩阵与题设的矩阵一致。
