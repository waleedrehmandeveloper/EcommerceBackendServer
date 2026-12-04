import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
    username:{
        type:String,
        required:[true,'Please provide a username'],
        unique:[true,'Username already exists']
    },
    useremail:{
        type:String,
        required:[true,'Please provide a useremail'],
        unique:[true,'Useremail already exists']
    },
    userpassword:{
        type:String,
        required:[true,'Please provide a userpassword']
    },
    userRole:{
        type:String,
        enum:['customer','admin'],
        default:'customer'
    },
    isVerified:{
        type: Boolean,
        default: false
    }
},{
    timestamps:true
})

const UserModel = mongoose.model('User', userSchema)
export default UserModel