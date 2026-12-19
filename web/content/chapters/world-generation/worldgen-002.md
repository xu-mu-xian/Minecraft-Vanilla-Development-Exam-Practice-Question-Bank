---
id: worldgen-002
chapter: world-generation
author: 徐木弦
type: single
order: 2
shuffleOptions: false
---

下列说法与自定义世界生成各文件种类的引用关系有关，其中错误的一项是

## 选项

- 噪声可以被密度函数引用
- 密度函数可以被噪声设置引用
- 雕刻器可以被生物群系引用
- 噪声设置可以被维度类型引用 {correct}

## 解析

自定义世界生成模块内各文件的引用关系如下图所示：

![自定义世界生成模块引用关系图](media/worldgen-references.png)

可见噪声设置可以被维度引用，而不能被维度类型引用，故D项错误。
