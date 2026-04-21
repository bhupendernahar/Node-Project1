import express from 'express';
// import { connect } from 'http2';
import { MongoClient, ObjectId } from 'mongodb';
import path from 'path';


const app = express();
const publicPath = path.resolve('public')

const dbName = "node-project1"
const collectionName = "todo"
const url ="mongodb://localhost:27017/"
const client = new MongoClient(url)
await client.connect()


app.use(express.static(publicPath))
app.use(express.urlencoded({extended:true}))
app.use(express.json())
app.set("view engine", "ejs");



app.get("/", async(req, res) => {
    const db = client.db(dbName)
    const collection = db.collection(collectionName)
    const result = await collection.find().toArray()
    // console.log(result);
    res.render('list',{result});
});


app.get("/add", (req, res) => {
    res.render("add");
});

app.get("/update", (req, res) => {
    res.render("update");
});

app.post("/update",(req,res)=>{
    res.redirect("/")
})

app.post("/add",async(req,res)=>{
    const db = client.db(dbName)
    const collection = db.collection(collectionName)
    const result = await collection.insertOne(req.body);
    // console.log(req.body);
    
    if(result){
        res.redirect("/")
    }
    else{
        res.redirect("/add")
    }
})

app.get("/delete/:id",async(req,res)=>{
    const db = client.db(dbName)
    const collection = db.collection(collectionName)
    const result = await collection.deleteOne({_id : new ObjectId(req.params.id)});
    // console.log(req.body);
    
    if(result){
        res.redirect("/")
    }
    else{
        res.send("error found")
    }
})

app.get("/update/:id",async(req,res)=>{
    const db = client.db(dbName)
    const collection = db.collection(collectionName)
    const result = await collection.findOne({_id : new ObjectId(req.params.id)});
    if(result){
        res.render("update",{result})
    }
    else{
        res.send("error found")
    }
})

app.post("/update/:id",async(req,res)=>{
    const db = client.db(dbName)
    const collection = db.collection(collectionName)
    const filter = {_id: new ObjectId(req.params.id)}
    const updateData = {$set: {title:req.body.title , description:req.body.description }}
    const result = await collection.updateOne(filter ,updateData);
    if(result){
        res.redirect("/")
    }
    else{
        res.send("error found")
    }
})

app.post("/multi-delete",async(req,res)=>{
    const db = client.db(dbName)
    const collection = db.collection(collectionName)
    let selectedTask = undefined
    // const selectedTask = req.body.selectedTask.map((id) => new ObjectId(id))
    if(Array.isArray(req.body.selectedTask)){
        selectedTask = req.body.selectedTask.map((id)=>new ObjectId(id));
    } else{
        selectedTask = [new ObjectId(req.body.selectedTask)];
    }
    const result = await collection.deleteMany({_id:{$in:selectedTask}})
    if(result){
        res.redirect("/")
    }
    else{
        res.send("error found")
    }
})

app.listen(3200);