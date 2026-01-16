// const mongoose = require('mongoose');

// const postschema = mongoose.Schema({
//     postdata :String,
//     user:{
//         type:mongoose.Schema.Types.ObjectId,
//         ref:"user",
//     },
//     date:{
//         type:Date,
//         default : Date.now
//     }
// });

// module.exports = mongoose.model('post',postschema); 

////////////////////////////////////////////////////////////////////////////////////////////////////

const mongoose = require('mongoose');

const postschema = mongoose.Schema({
    user :{
        type:mongoose.Schema.Types.ObjectId,
        ref:"post"
    },
    date:{
        type:Date,
        default:Date.now
    },
    content:String,
    likes:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:"user"
    }]
});

module.exports = mongoose.model('post',postschema);