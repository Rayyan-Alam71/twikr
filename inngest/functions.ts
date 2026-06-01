import prisma from "@/lib/prisma";
import { inngest } from "./client";
import { AnalysisStatus } from "@/app/generated/prisma/enums";
import { extractLinks, extractText, getDocumentProxy } from "unpdf";

export const analyzeResume = inngest.createFunction(
  { id: "analyze-resume", triggers : { event: "resume/analyze" } },

  async ({ event }) => {

    const { analysisId, resumeUrl, jobDescription } = event.data;

    await prisma.analyses.update({
        where : {
            id : analysisId
        },
        data :{
            status : AnalysisStatus.PROCESSING
        }
    })

    // Extract PDF
    const response = await fetch(resumeUrl)
    const buffer = await response.arrayBuffer()

    const pdf = await getDocumentProxy(new Uint8Array(buffer))

    // extract texts, total pages and links
    const { text, totalPages } = await extractText(pdf, { mergePages : true})
    const { links } = await extractLinks(pdf)

    // Convert to JSON 

    const resumeExtractedPayload : {[key : string] : string | string[]} = {
        resumeContent : text,
        socialLinks : links,
        jobDescriptionApplyingFor : jobDescription
    }

    // Run LLM analysis to find gaps and improvement areas

    const gapsAndImprovementResponse = await runLLMAnalysis(resumeExtractedPayload)
    
    // Store result

//   await db.analysis.update({
//       where: { id: analysisId },
//       data: {
//           status: "COMPLETED",
//           result: analysisResult
//       }
//   });
  }
);