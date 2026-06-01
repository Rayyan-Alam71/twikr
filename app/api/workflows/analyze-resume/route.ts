import { inngest } from "@/inngest/client";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "../../auth/[...nextauth]/route";

interface ServerSession{
    user ?  : {
        id : string,
        name : string,
        email : string,
        image :string
    }
}


export async function POST(req : NextRequest){

    const session : ServerSession | null = await getServerSession(authOptions)

    if(!session?.user){
        return NextResponse.json({
            success : false,
            msg : 'user not validated'
        })
    }
    const { resumeUrl, jobDescription } : { [key : string] : string | null } = await req.json()

    if(!resumeUrl || !jobDescription){
        return NextResponse.json({
            success: false,
            msg: 'resume url or JD not found'
        })
    }

    const analysis = await prisma.analyses.create({
        data : {
            userId : session.user.id,
            jobDescription,
            resumeUrl
        }
    })

    if(!analysis){
        return NextResponse.json({
            success : false,
            msg : 'analyses col cannot be created'
        })
    }

    await inngest.send({
        name : "resume/analyze",
        data : {
            "analysisId" : analysis.id,
            "resumeUrl" : resumeUrl,
            "jobDescription" : jobDescription
        }
    })
}

export async function GET(){
    const session = await getServerSession(authOptions)
    return NextResponse.json({
        data : session
    })
}