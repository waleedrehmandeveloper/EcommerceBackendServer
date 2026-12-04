import mongoose from 'mongoose'
import color from 'colors'
import config from './dotenv.js'

const Db = ()=>{
    try {
        mongoose.connect(config.MONGO_URI)
        console.log(color.green('Db Connected'))
    } catch (error) {
        console.log(color.red(error))
    }
}

export default Db