"use client"

import { useSession } from "next-auth/react"

export default function Result(){

    const session = useSession()
    console.log(session.data)
    return (
        <div>
            
        </div>
    )
}