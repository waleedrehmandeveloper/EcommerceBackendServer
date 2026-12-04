import { Worker } from 'bullmq';
import color from 'colors'
import { connection } from '../queues/email.queue.js';
import transporter from '../config/mail.js'
import config from '../config/dotenv.js'

const worker = new Worker(
    'emails',
    async (job) => {
        if (job.name !== 'send-otp' && job.name !== 'resend-otp') {
            throw new Error(`Unsupported email job: ${job.name}`)
        }

        const { useremail, otp } = job.data
        if (!useremail || !otp) {
            throw new Error('Email OTP job is missing its recipient or OTP')
        }

        const info = await transporter.sendMail({
            from: config.EMAIL_USER,
            to: useremail,
            subject: 'Your verification code',
            text: `Your verification code is ${otp}. It expires in 5 minutes.`
        })
        // check kar sakte han status
        // console.log('Email sent:', info.messageId)
        // console.log('Accepted:', info.accepted)
        // console.log('Rejected:', info.rejected)

        console.log(color.yellow('processing email job', job.id))
    }, { connection }
)

worker.on('completed', (job) => {
    console.log(color.green('email otp send job completed', job.id))
})
worker.on('failed', (job, err) => {
    console.log(color.red('email otp send job failed'), job?.id, err.message)
    console.log(color.red('Reason:'), err.message)
})