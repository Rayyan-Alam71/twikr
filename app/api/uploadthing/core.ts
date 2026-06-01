import { createUploadthing, type FileRouter } from "uploadthing/next";
import {v4 as uuid} from "uuid"
import { promises } from "fs";
import path from "path";
import { getDocumentProxy, extractText, extractLinks} from "unpdf"
import { inngest } from "@/inngest/client";
import prisma from "@/lib/prisma";
const f = createUploadthing();

// const auth = (req: Request) => ({ id: "fakeId" }); // Fake auth function

// FileRouter for your app, can contain multiple FileRoutes
export const ourFileRouter = {
  // Define as many FileRoutes as you like, each with a unique routeSlug
  pdfUploader: f({
    pdf: {
      /**
       * For full list of options and defaults, see the File Route API reference
       * @see https://docs.uploadthing.com/file-routes#route-config
       */
      maxFileSize: "4MB",
      maxFileCount: 1,
    },
  })
    // Set permissions and file types for this FileRoute
    .middleware(async ({ req }) => {
      // This code runs on your server before upload
    //   const user = await auth(req);

    //   If you throw, the user will not be able to upload
    //   if (!user) throw new UploadThingError("Unauthorized");

      // Whatever is returned here is accessible in onUploadComplete as `metadata`
      return { userId: "fakeId" };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      // This code RUNS ON YOUR SERVER after upload
      console.log("Upload complete for userId:", metadata.userId);

      console.log("file url", file.ufsUrl);
    
      try{

        // const analysis = await prisma.analyses.create({
        //   data : {
        //     userId :  "userId",
        //     resumeUrl : file.ufsUrl,
        //     jobDescription :  
        //   }
        // })
        await inngest.send({
          name : "app/task.created",
          data : {
            analysisId : String(uuid())
          }
        })
        // // download the uploaded file
        // const response = await fetch(file.ufsUrl)
        // const buffer = await response.arrayBuffer()

        // // parse the pdf 
        // const pdf = await getDocumentProxy(new Uint8Array(buffer))

        // // extract the text and total pages
        // const { totalPages, text} = await extractText(pdf, { mergePages : true})

        // // extract links
        // const { links } = await extractLinks(pdf)
        // const filePath = path.join(process.cwd(), 'data', 'output.txt')
        // await promises.writeFile(filePath, JSON.stringify({CONTENT : text, TOTALPAGES:totalPages, LINKS:links}), 'utf-8')

        
      }catch(e:any){
        console.error(e)
        console.log("some error occurred")
      }
      // !!! Whatever is returned here is sent to the clientside `onClientUploadComplete` callback
      return { uploadedBy: metadata.userId };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
