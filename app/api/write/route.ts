import { NextRequest } from "next/server";
import path from "path";
import { promises as fs } from "fs";

export async function GET(req: NextRequest){
    const filePath = path.join(process.cwd(), 'data', 'output.txt')
    await fs.writeFile(filePath, "this is a sample text", 'utf-8')

}