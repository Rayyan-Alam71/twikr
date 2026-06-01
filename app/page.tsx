"use client";

import { UploadButton } from "@/utils/uploadthing";
import { signIn, useSession } from "next-auth/react";
import { redirect, useRouter } from "next/navigation";
import { useEffect, useState } from "react";


export default function Home() {
  const router = useRouter()

  const [jobDescription, setJobDescription] = useState<String>("")
  const [resumeUrl, setResumeUrl] = useState<String>("")
  const [toggleSignButton , setToggleSignButton] = useState<boolean>(true)

  const session = useSession()

  // console.log(session.data?.user)
  useEffect(()=>{
    console.log(session.data)
    if(session?.data?.user){
      setToggleSignButton(false)
      console.log(session.data.user)
    }
  }, [session.data])

  async function handleClick(){
    await fetch("/api/workflows/analyze-resume", {
      method : "POST",
      body : JSON.stringify({
        resumeUrl,
        jobDescription
      })
    })
  }
  return (
    <div className="min-h-screen max-w-5xl flex flex-col justify-center">
      <button onClick={()=>signIn()} className="border-gray-700 px-4 py-2 rounded-md border max-w-20">Sign In</button>
      <div className="flex items-center justify-between p-24 gap-20">

        <textarea onChange={(e)=>setJobDescription(e.target.value)} name="jobDescription" id="" rows={10} cols={100} className="border border-gray-800 rounded-md" >

        </textarea>

        <UploadButton
          endpoint="pdfUploader"
          onClientUploadComplete={(res) => {
            // Do something with the response
            console.log("Files: ", res);
            setResumeUrl(res[0].ufsUrl)
          }}
          onUploadError={(error: Error) => {
            // Do something with the error.
            alert(`ERROR! ${error.message}`);
          }}
        />
      </div>

      <button onClick={handleClick} className="border border-gray-800 rounded-md px-4 py-2 max-w-80 mx-auto cursor-pointer hover:bg-blue-500 transition-all ease-in duration-300">Rnn Analysis</button>
    </div>
  );
}
