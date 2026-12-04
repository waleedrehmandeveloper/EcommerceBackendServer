import mongoose from 'mongoose'

const sessionSchema = new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',
        required:[true,'Please provide a user id']
    },
    userAgent:{
        type:String,
        required:[true,'Please provide a user agent']
    },
    userIp:{
        type:String,
        required:[true,'Please provide a user ip']
    },
    revoked:{
        type:Boolean,
        default:false
    }
},{
    timestamps:true
})

const SessionModel = mongoose.model('Sessions', sessionSchema)
export default SessionModel
