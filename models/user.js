// const mongoose = require('mongoose');

// mongoose.connect("mongodb://127.0.0.1:27017/testingdatabase");

// const userschema = mongoose.Schema({
//     username:String,
//     email:String,
//     age:Number,
//     posts:[
//         {
//             type:mongoose.Schema.Types.ObjectId,
//             ref : "post",
//         }
//     ]
// });

// module.exports = mongoose.model('user',userschema);

/////////////////////////////////////////////////////////////////////////////////////////////////////
/////////// MINI PROJECT

const mongoose = require('mongoose');

mongoose.connect("mongodb://127.0.0.1:27017/miniproject");

const userSchema = mongoose.Schema({
    username: String,
    name: String,
    email: String,
    password: String,
    age: Number,
    profilepic:{
        type:String,
        default:"defaultimg.jpg"
    },
    post: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "post"
    }]
});

module.exports = mongoose.model('user',userSchema);


