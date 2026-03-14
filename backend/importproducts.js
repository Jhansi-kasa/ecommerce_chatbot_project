const fs = require("fs")
const csv = require("csv-parser")
const db = require("./db")

let rows = []

fs.createReadStream("./dataset/amazon_products.csv")
.pipe(csv())
.on("data",(data)=>{
 rows.push(data)
})
.on("end",()=>{

 console.log("CSV loaded:",rows.length)

 // shuffle rows
 rows.sort(()=>0.5 - Math.random())

 // select 10k
 const sample = rows.slice(0,500)

 sample.forEach(p=>{

  const query = `
  INSERT INTO products
  (asin,title,image_url,product_url,rating,reviews,price,category_id,is_best_seller,bought_last_month)
  VALUES (?,?,?,?,?,?,?,?,?,?)
  `

  db.query(query,[
   p.asin,
   p.title,
   p.imgUrl,
   p.productURL,
   parseFloat(p.stars) || 0,
   parseInt(p.reviews) || 0,
   parseFloat(p.price) || 0,
   parseInt(p.category_id) || 0,
   p.isBestSeller === "TRUE",
   parseInt(p.boughtInLastMonth) || 0
  ])

 })

 console.log("Random 10k products imported")

})