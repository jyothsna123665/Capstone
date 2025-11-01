
const express =require('express');
const app = express();
const mongoose = require('mongoose');
const dotenv=require('dotenv');
const jwt=require('jsonwebtoken');

dotenv.config();

app.post('/user/generateToken',(req,res)=>{
    let jwtsecretkey=process.env.JWT_SECRET_KEY;
    let data={
        time:Date(),
        userId:1,
    }
    const token=jwt.sign.apply(data,jwtsecretkey);
    res.send(token);
});

mongoose.connect('mongodb://localhost:27017/user')
.then((result)=>{
    console.log('Connected to MongoDB');
    })
.catch((err)=>{
    console.error(err);
});


app.use(express.json());

const bookSchema = new mongoose.Schema({
    name:{
        type: String,
        required: true
    },
    author:{
        type: String,
        required: true
    },
    genre:{
        type: String,
        required: true
    },
    available:{
        type: Boolean,
        required: true,
        default:true,
        timeStamp:true
    }
});


const userSchema = new mongoose.Schema({
    name:{
        type: String,
        required: true
    },
    username:{
        type: String,
        required: true,
        unique:true
    },
    password:{
        type: String,
        required: true
    },
    email:{
        type: String,
        unique:true,
        required: true
    },
    mobile:{
        type:String,
        unique:true,
        required:true
    },
    admin:{
        type:Boolean,
        required:true,
        default:false
    }
});

const borrowSchema = new mongoose.Schema({
    username:{
        type: String,
        required: true
    },
    bookid:{
        type: mongoose.ObjectId,
        required: true,
        unique:true,
        ref:'Book'
    },
    duedate:{
        type: Date,
        required: 'Must Have DueDate',
        default:()=>new Date(+new Date()+15*24*60*1000),
        timeStamp:true
    },
    email:{
        type: String,
        unique:true,
        required: true
    },
    mobile:{
        type:String,
        unique:true,
        required:true
    },
    admin:{
        type:Boolean,
        required:true,
        default:false
    }
});

const returnSchema = new mongoose.Schema({
    username:{
        type: String,
        required: true
    },
    bookid:{
        type: mongoose.ObjectId,
        required: true,
        unique:true,
        ref:'Book'
    },
    duedate:{
        type: Date,
        ref:'borrowRecord',
        fine:'Number',
        timeStamp:true
    }
});

const books = mongoose.model('book',bookSchema,'collection');
const users = mongoose.model('user',userSchema,'collection');
const borrows = mongoose.model('borrow',borrowSchema,'collection');
const returns = mongoose.model('return',returnSchema,'collection');


app.get('/getbooks', async (req,res) => {
try{
const allbooks = await books.find();
res.status(200).json(allbooks);
}catch(err){
res.status(500).json({error:err.message});
}
});

app.get('/getusers', async (req,res) => {
try{
const allusers = await users.find();
res.status(200).json(allusers);
}catch(err){
res.status(500).json({error:err.message});
}
});

app.post('/createbook', async(req,res) => {
try{
const newbook = new books(req.body);
await newbook.save();
res.status(201).json(newbook);
}catch(error){
res.status(500).json({error:error.message});
}
});

app.get('/getborrows', async (req,res) => {
try{
const allborrows = await borrows.find();
res.status(200).json(allborrows);
}catch(err){
res.status(500).json({error:err.message});
}
});

app.get('/getreturns', async (req,res) => {
try{
const allreturns = await returns.find();
res.status(200).json(allreturns);
}catch(err){
res.status(500).json({error:err.message});
}
});

app.put('/books/:id', async(req,res)=>{
try{
const update = await borrows.findByIdAndUpdate(
req.params.bookid,
req.body, {new: true}
);
if(!update){
return res.status(404).json({error:"Book not Found"});
}
res.json(update);
} catch(error){
res.status(500).json({error:error.message});
}
})


let PORT=process.env.PORT || 3000;
app.listen(PORT,()=>{
console.log(`Server is running at ${PORT}`)
});