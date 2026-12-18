#let choices(
  ..items, 
  cols: auto, 
  row-gutter: 12pt,     
  column-gutter: 15pt   
) = {
  let items-list = items.pos()
  block(width: 100%)[
    #set par(first-line-indent: 0em, leading: row-gutter)
    #layout(size => {
      let max-width = size.width
      context {
        let gutter-pure-pt = measure(h(column-gutter)).width
        let max-item-width = 0pt
        for (lbl, content) in items-list {
          let item-size = measure([#lbl #content])
          if item-size.width > max-item-width {
            max-item-width = item-size.width
          }
        }
        let final-cols = if cols != auto {
          cols
        } else {
          let gutter-4 = gutter-pure-pt * 3
          let gutter-2 = gutter-pure-pt * 1
          
          if (max-item-width * 4 + gutter-4) < max-width {
            4
          } else if (max-item-width * 2 + gutter-2) < max-width {
            2
          } else {
            1
          }
        }
        let final-cols = if final-cols == 3 { 2 } else { final-cols }
        let final-cols = calc.min(4, calc.max(1, final-cols))
        grid(
          columns: (1fr,) * final-cols,
          row-gutter: row-gutter,
          column-gutter: column-gutter,
          align: horizon,

          ..items-list.map(item => {
            let (lbl, content) = item

            grid(
              columns: (auto, 1fr),
              column-gutter: 0.4em,
              lbl,
              block(
                width: 100%,
                par(content),
              ),
            )
          })
        )
      }
    })
  ]
}

#let auto-choices(..args, cols: auto, row-gutter: 0.8em, column-gutter: 15pt) = {
  let labels = ("A.", "B.", "C.", "D.", "E.", "F.")
  let raw-items = args.pos()
  let formatted-items = ()
  for (i, item) in raw-items.enumerate() {
    let lbl = labels.at(i, default: "")
    formatted-items.push(( [#lbl], [#item] ))
  }
  choices(..formatted-items, cols: cols, row-gutter: row-gutter, column-gutter: column-gutter)
}