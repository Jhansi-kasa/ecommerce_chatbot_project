const fs = require("fs")
const csv = require("csv-parser")
const db = require("./db")

fs.createReadStream("./dataset/categories.csv")
.pipe(csv())
.on("data",(row)=>{

    const query = `
    INSERT INTO categories (id,category_name)
    VALUES (?,?)
    `

    db.query(query,[
        parseInt(row.id),
        row.category_name
    ])

})
.on("end",()=>{

    console.log("Categories imported successfully")

})