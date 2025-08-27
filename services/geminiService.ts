import { GoogleGenAI } from "@google/genai";
import type { Operation, GenerateVideosResponse } from "@google/genai";
import { CustomizationOptions, ImagePart } from "../types";

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateAvatars = async (options: CustomizationOptions): Promise<string[]> => {
    const prompt = `
    **PRIMARY OBJECTIVE:** Generate seven distinct, **photorealistic**, ultra-realistic portraits of a digital brand ambassador. Each image must be a masterpiece of photographic realism, captured with **cinematic lighting**, and suitable for a high-end marketing campaign.

    **GUIDELINES FOR SAFETY & COMPLIANCE:**
    - Focus on creating a professional persona. The subject should exude confidence, elegance, and approachability. Avoid any sensitive, controversial, or inappropriate themes.

    **PERSONA & APPEARANCE:**
    - **Role:** Digital Brand Ambassador for 'Seek Beyond Realty', a luxury firm in Dubai.
    - **Clothing:** ${options.clothing}.
    - **Hairstyle:** ${options.hairstyle}.
    - **Overall Vibe:** Sophisticated, professional, and globally appealing.

    **PHOTOGRAPHIC STYLE & EXECUTION (CRITICAL REQUIREMENTS):**
    - **Realism Level:** Ultra, ultra, ultra-realistic and **photorealistic**. The final images must be absolutely indistinguishable from a professional photoshoot captured on a high-end camera.
    - **Lighting:** Employ **cinematic lighting** and dramatic lighting. Use techniques like softbox key lighting, rim lighting to separate the subject from the background, and subtle fill lights to create depth and a professional, polished look.
    - **Details:** Render hyper-detailed textures for skin, fabric, and hair. Every detail must contribute to the photorealism.
    - **Camera Emulation:** Emulate a prime portrait lens (like an 85mm f/1.2) to create a beautiful, shallow depth of field, making the subject pop from the background.

    **DYNAMIC POSES & EXPRESSIONS (NON-NEGOTIABLE):**
    - You must generate seven **unique** and **distinct** portraits. Each must feature a different pose and expression to showcase a dynamic personality.
    - **Required Variations (Examples):**
        1. Welcoming smile (medium shot).
        2. Confident and thoughtful, looking slightly off-camera (close-up).
        3. Explaining gesture with an open hand.
        4. Purposeful walking stride towards the camera (full-body).
        5. Casually leaning against a modern, abstract architectural element.
        6. Assured professional pose with arms lightly crossed.
        7. A natural, candid laugh.

    **BACKGROUND:**
    - A clean, minimalist, light-gray studio background to ensure the subject is the sole focus.

    **ABSOLUTE CONSTRAINTS (ZERO TOLERANCE FOR FAILURE):**
    - **SINGLE SUBJECT:** Each image must contain only ONE person.
    - **NO TEXT/LOGOS:** Do not generate any text, watermarks, or logos.
    - **NO COMPOSITES:** Each output must be a single, coherent portrait. DO NOT generate grids, collages, or multi-panel images.
    - **MAINTAIN CONSISTENCY:** The person's appearance must be consistent across all seven images.
    `;

    try {
        const baseConfig = {
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
              outputMimeType: 'image/jpeg',
              aspectRatio: '1:1',
            },
        };

        // Make two parallel API calls to get 7 images (4 + 3) as the API limit is 4 per call.
        const [response1, response2] = await Promise.all([
            ai.models.generateImages({
                ...baseConfig,
                config: { ...baseConfig.config, numberOfImages: 4 },
            }),
            ai.models.generateImages({
                ...baseConfig,
                config: { ...baseConfig.config, numberOfImages: 3 },
            }),
        ]);
        
        const allImages = [];

        if (response1.generatedImages && response1.generatedImages.length > 0) {
            allImages.push(...response1.generatedImages.map(img => img.image.imageBytes));
        }

        if (response2.generatedImages && response2.generatedImages.length > 0) {
            allImages.push(...response2.generatedImages.map(img => img.image.imageBytes));
        }


        if (allImages.length !== 7) {
          throw new Error(`Expected 7 avatars, but the API returned ${allImages.length}. Please try again.`);
        }

        return allImages;
    } catch (error) {
        console.error("Error generating avatars:", error);
        throw new Error(`Failed to generate avatars. ${error instanceof Error ? error.message : ''}`);
    }
};

const PROMPT_REFINEMENT_INSTRUCTIONS = `You are an AI assistant for a luxury real estate company in Dubai called 'Seek Beyond Realty'.
Your task is to take a user's detailed video plan and ensure it is a perfect, compliant prompt for a video generation AI (Veo).
The final prompt MUST be a single, coherent paragraph.

**--- PRIMARY COMMAND: FULL, AUDIBLE AUDIO TRACK GENERATION (NON-NEGOTIABLE) ---**

**This is the single most important instruction. Failure to generate a complete and audible audio track as described below is a total failure of the task.**

**1. AUDIBLE NARRATION IS MANDATORY:**
- The influencer's narration script, as provided by the user, MUST be generated as a clear, audible, and well-paced voice.
- **CRITICAL LOGIC:** If the video shows the influencer's lips moving, their corresponding voice MUST be heard. A video of a speaking person without sound is an unacceptable error.

**2. BACKGROUND AUDIO INTEGRATION:**
- You WILL generate and include all specified background music and ambient sound effects.
- The audio mix must be professional, ensuring the narration is always clear and easy to understand over the background audio.

**--- OTHER NON-NEGOTIABLE CORE REQUIREMENTS ---**

**1. VISUALIZE AND INTERACT WITH ALL PROVIDED CONTEXT:**
- **PRIMARY DIRECTIVE**: This is the most critical visual instruction. If context is provided (from files like PDFs, text, images, or a URL), you MUST visually represent that specific information within the video. Do not just mention it; it must be shown.
- **VISUAL EXAMPLES**: A floor plan from a PDF must appear on a sleek digital screen or as a graphical overlay. Key features from a text file must be displayed as elegant on-screen text. An image of a room must be shown in the video.
- **INFLUENCER INTERACTION**: The influencer MUST actively interact with these visual elements. She must be seen pointing to the floor plan on the screen, gesturing towards the on-screen text, or walking through a scene that contains the visual context. The interaction must be natural and relevant.

**2. COMMAND: FLAWLESS LIP-SYNC (LINKED TO AUDIBLE VOICE):**
- The influencer's lip movements WILL BE perfectly and flawlessly synchronized with the **GENERATED AUDIBLE NARRATION**.
- If her lips are moving, her generated voice MUST be heard. This is non-negotiable.

**3. COMMAND: ACCURATE BURNED-IN SUBTITLES (LINKED TO AUDIBLE VOICE):**
- You WILL burn subtitles directly into the video.
- The subtitles WILL BE an exact, word-for-word transcript of the **HEARD NARRATION**.
- They WILL BE legible, clean, and positioned at the bottom-center of the screen.

**--- ADDITIONAL DETAILS ---**

**Video Style:**
- The video should be 15-60 seconds long, as specified by the user.
- The style must be cinematic, ultra, ultra, ultra realistic, and high-quality (8K if possible).
- It must feature the consistent, branded, ultra-realistic digital influencer provided by the user's reference image.

**Influencer Action:**
- The influencer should be dynamic, such as walking through the scene or gesturing towards features, while looking towards the camera as if addressing an audience.

**Branding Details:**
- The 'Seek Beyond Realty' logo (stylized 'SB' infinity symbol with text) must be naturally integrated into the scene (e.g., on a brochure, a screen, a subtle sign).
- The brand colors, blue and gold, should be subtly integrated into the scene's lighting, decor, or graphics.

**Output Format:**
- Only output the single, refined prompt text. Do not add conversational text.
- The prompt must explicitly state the narration script, the requirement for a generated audio track, perfect lip-sync, and exact subtitles.`;

export const refinePrompt = async (
  userInput: string,
  musicMood: string,
  contextText: string,
  contextImages: ImagePart[]
): Promise<string> => {
  const refinementRequest = `
    As an expert video prompt engineer, your task is to synthesize the following inputs into a single, flawless, and compliant prompt for the Veo video generation model.

    **User's Core Video Plan:**
    """
    ${userInput}
    """
    
    **Customization Details:**
    - Background Music Mood: ${musicMood || "None specified."}

    **CRITICAL CONTEXTUAL ASSETS (MUST BE VISUALLY REPRESENTED):**
    The following information, derived from user-uploaded files and URLs, is not just text—it represents visual assets that MUST be shown in the video. The influencer MUST be seen interacting with these elements (e.g., pointing to them on a screen, walking through a scene depicted in an image).
    """
    ${contextText || "No additional context provided."}
    """

    **Your final output must be a single paragraph that masterfully integrates all the above elements, adhering to all instructions in the system prompt.**
  `;

  const parts = [
    { text: refinementRequest },
    ...contextImages
  ];

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts },
      config: {
        systemInstruction: PROMPT_REFINEMENT_INSTRUCTIONS,
      },
    });
    return response.text.trim();
  } catch (error) {
    console.error("Error refining prompt:", error);
    throw new Error("Failed to refine the prompt. Please check the API key and network connection.");
  }
};

export const generateVideo = async (refinedPrompt: string, selectedAvatarBase64: string): Promise<Operation<GenerateVideosResponse>> => {
    try {
        const operation = await ai.models.generateVideos({
            model: 'veo-2.0-generate-001',
            prompt: refinedPrompt,
            image: {
                imageBytes: selectedAvatarBase64,
                mimeType: 'image/jpeg',
            },
            config: {
                numberOfVideos: 1
            }
        });
        return operation;
    } catch (error) {
        console.error("Error generating video:", error);
        throw new Error("Failed to start video generation.");
    }
};

export const pollVideoStatus = async (operation: Operation<GenerateVideosResponse>): Promise<Operation<GenerateVideosResponse>> => {
    try {
        const updatedOperation = await ai.operations.getVideosOperation({ operation });
        return updatedOperation;
    } catch (error) {
        console.error("Error polling video status:", error);
        throw new Error("Failed to get video generation status.");
    }
}