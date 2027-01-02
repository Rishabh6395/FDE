import { Worker } from "bullmq";

const worker = new Worker(
    'file-upload-queue',
    async (job) => {
        console.log("Job data: ",job.data)
        const data = JSON.parse(job.data)
        /*
            path: data.path
            read the pdf from path,
            chunck the pdf,
            call the openai embedding model for every chunk,
            store the chunk in qdarnt db
        */
    },
    {concurrency: 100, connection: {
        host: 'localhost',
        port: '6379',
    }}
);