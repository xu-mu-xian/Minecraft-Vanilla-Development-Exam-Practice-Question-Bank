---
id: world-005
chapter: world-save-format
author: 徐木弦
type: single
order: 5
shuffleOptions: true
---

将展示实体在渲染上同时沿 $x$、$y$ 和 $z$ 轴镜像需要的仿射变换矩阵为

## 选项

- $\begin{pmatrix}-1&0&0&0\\0&1&0&0\\0&0&-1&0\\0&0&0&-1\end{pmatrix}$
- $\begin{pmatrix}-1&0&0&0\\0&-1&0&0\\0&0&-1&0\\0&0&0&-1\end{pmatrix}$
- $\begin{pmatrix}-1&0&0&0\\0&-1&0&0\\0&0&-1&0\\0&0&0&1\end{pmatrix}$ {correct}
- $\begin{pmatrix}-1&0&0&0\\0&-1&0&0\\0&0&1&0\\0&0&0&-1\end{pmatrix}$

## 解析

将一个展示实体沿 $x$、$y$ 和 $z$ 轴同时作镜像变换，变换方程可写作：

$$
\begin{cases}
-x_0=x\\
-y_0=y\\
-z_0=z\\
1=1
\end{cases}
$$

将其写成矩阵的形式

$$
\begin{pmatrix}-1&0&0&0\\0&-1&0&0\\0&0&-1&0\\0&0&0&1\end{pmatrix}
\begin{pmatrix}x_0\\y_0\\z_0\\1\end{pmatrix}
=
\begin{pmatrix}x\\y\\z\\1\end{pmatrix}
$$

由此可得变换矩阵。
