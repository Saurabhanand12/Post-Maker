// const express = require('express');
// const app = express();
// const mongoose = require('mongoose');
// const userModel = require("./models/user")
// const postModel = require("./models/post")

// app.get('/',(req,res)=>{
//     res.send("hello world");
// });

// app.get("/create",async (req,res)=>{
//     let user = await userModel.create({
//         username:"saurabh",
//         email:"saurabh@gmail.com",
//         age:20,
//     });
//     res.send(user);
// });

// app.get("/post/create",async (req,res)=>{
//     let post = await postModel.create({
//         postdata:"hello bhai log kaise ho ap sab",
//         user:"6890cbb82eed4a99bc50ae1c",
//     })

//     let user = await userModel.findOne({_id:"6890cbb82eed4a99bc50ae1c"});
//     user.posts.push(post._id);
//     await user.save();
//     res.send({post,user});
// })


// app.listen(4000); 

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//////////////// MINI PROJECT //////////
const express = require('express');
const app = express();
const userModel = require('./models/user');
const postModel = require('./models/post');
const path = require('path');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const cookieParser = require('cookie-parser');
const user = require('./models/user');
const upload = require('./Config/multerconfig');

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.set("view engine","ejs");
app.use(express.static(path.join(__dirname, 'public')));
app.use(cookieParser()); 
app.use(express.static("public"));



app.get('/',(req,res) =>{
    res.render("index");
});

app.get('/login',(req,res)=>{
    res.render("login");
})

app.get('/profile/upload',(req,res)=>{
    res.render("profileupload");
})

app.post('/upload', isloggedin, upload.single("image"), async (req,res)=>{
    let user = await userModel.findOne({email:req.user.email});
    user.profilepic = req.file.filename;
    await user.save();
    res.redirect('/profile');
})

app.get('/profile',isloggedin,async (req,res)=>{
    let user = await userModel.findOne({email:req.user.email}).populate("post");
    res.render("profile",{user});
})

app.get('/delete/:id',async (req,res)=>{
    await postModel.findByIdAndDelete({_id : req.params.id});
    res.redirect("/profile");
});

app.get('/like/:id',isloggedin,async (req,res)=>{

    let post = await postModel.findOne({_id:req.params.id}).populate("user");

    let index = post.likes.indexOf(req.user.userid);

        if (index === -1) {
            // User has not liked → add like
            post.likes.push(req.user.userid);
        } else {
            // User already liked → remove like
            post.likes.splice(index, 1);
        }

    await post.save();
    res.redirect("/profile");
});

app.get("/edit/:id",isloggedin, async(req,res)=>{
    let post = await postModel.findOne({_id:req.params.id}).populate("user");

    res.render("edit",{post});
});

app.post("/update/:id",isloggedin, async(req,res)=>{
    let post = await postModel.findOneAndUpdate({_id:req.params.id},{content:req.body.content});

    res.redirect("/profile");
})
app.post('/post', isloggedin ,async (req,res)=>{
    let user = await userModel.findOne({email:req.user.email});
    let {content} = req.body;

    let post = await postModel.create({
        user:user._id,
        content
    });

    user.post.push(post._id);
    await user.save();
    res.redirect("/profile");
});

app.post('/register',async (req,res)=>{
    let {username,name,email,password,age} = req.body;

    let exuser = await userModel.findOne({email});
    if(exuser) return res.status(409).send("user already registered");

    bcrypt.genSalt(10,(err,salt)=>{
        bcrypt.hash(password,salt,async (err,hash)=>{
           let user = await  userModel.create({
                username,
                name,
                email,
                password:hash,
                age,
            });
            let token = jwt.sign({email:email,userid : user._id},"shhhh");
            res.cookie("token",token);
            res.send(`
                <script>
                    alert("You are registered");
                    window.location.href = "/profile";

                </script>
            `);
        });
    });
});

app.post('/login',async (req,res)=>{
    let {email,password}  = req.body;

    let exuser = await userModel.findOne({email});
    if(!exuser) return res.status(500).send("Email id or Password is not match");

    bcrypt.compare(password,exuser.password ,(err,result)=>{
        if(result){
            let token = jwt.sign({email:email,userid :exuser._id},"shhhh");
            res.cookie("token",token);
            res.redirect('/profile')
        }
        else res.redirect('/login');
    });
});

app.get('/logout',(req,res)=>{
    res.cookie("token","");
    res.redirect('/login');
});

function isloggedin(req,res,next){
    if(req.cookies.token === "") res.redirect("/login");
    else{
        let data = jwt.verify(req.cookies.token,("shhhh"));
        req.user = data;
    }
    next();
}


app.listen(5001);