
import { ISSUE_TYPES } from '../constants.ts';
import type { IssueTypeKey } from '../types.ts';

/**
 * Simulates analyzing an image to determine the issue type.
 * This is a mock function that replaces the actual Gemini API call.
 * @param base64Data The base64 encoded image data (not used).
 * @param mimeType The mime type of the image (not used).
 * @returns A promise that resolves to a random issue type key after a delay.
 */
export const analyzeImageForIssueType = async (base64Data: string, mimeType: string): Promise<IssueTypeKey | null> => {
  console.log("Simulating image analysis. MimeType:", mimeType);

  return new Promise((resolve) => {
    // Wait for 2 seconds to simulate network and processing time
    setTimeout(() => {
      // Pick a random issue type from the list (excluding 'other' for a better demo)
      const relevantIssueTypes = ISSUE_TYPES.filter(t => t.key !== 'other');
      const randomIndex = Math.floor(Math.random() * relevantIssueTypes.length);
      const randomIssueKey = relevantIssueTypes[randomIndex].key;
      
      console.log("Simulated analysis result:", randomIssueKey);
      resolve(randomIssueKey);
    }, 2000);
  });
};
