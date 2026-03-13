// ---------------------------------------------------------------------------
// AIProfileExtractor — uses an injected AIClient to extract structured
// affiliate program profiles from page content.
//
// The extraction prompt is designed to produce reliable JSON output with
// per-field confidence scores.
// ---------------------------------------------------------------------------

import type { AIClient, ExtractionConfig, ExtractedProfile, RawProspect } from "../types";

export class AIProfileExtractor {
  constructor(
    private ai: AIClient,
    private extractionConfig: ExtractionConfig,
  ) {}

  /**
   * Extract a structured profile from page content for a given prospect.
   *
   * @param pageContent  Cleaned text from ContentExtractor (one or more pages).
   * @param prospect     The raw prospect being analysed (provides context).
   * @param sourceUrls   URLs that were analysed to produce `pageContent`.
   */
  async extractProfile(
    pageContent: string,
    prospect: RawProspect,
    sourceUrls: string[] = [],
  ): Promise<ExtractedProfile> {
    const prompt = this.buildExtractionPrompt(pageContent, prospect);

    const response = await this.ai.extractStructured<RawExtractionResponse>(
      prompt,
      pageContent,
      EXTRACTION_JSON_SCHEMA,
    );

    return this.parseExtractionResponse(response, prospect.id, sourceUrls);
  }

  // ----- Prompt construction -----

  private buildExtractionPrompt(content: string, prospect: RawProspect): string {
    const focusFields = this.extractionConfig.focusFields;
    const verticalTerms = this.extractionConfig.verticalTerms;

    return `You are analyzing an affiliate program page for "${prospect.name}" (${prospect.websiteUrl}).
Your task is to extract structured information about their affiliate/partner program.

Return a JSON object with the following structure. For any field you cannot find, use null or an empty array as appropriate. Include a confidence score (0.0-1.0) for each field based on how certain you are about the extracted value.

{
  "commissionRates": [
    { "type": "percentage|fixed|tiered", "value": "e.g. 5%", "conditions": "optional conditions" }
  ],
  "cookieDuration": {
    "days": <number or null>,
    "raw": "<original text>"
  },
  "paymentTerms": {
    "minimumPayout": "<e.g. EUR 50 or null>",
    "paymentFrequency": "<e.g. monthly or null>",
    "paymentMethods": ["bank transfer", "PayPal"]
  },
  "dataAccess": {
    "hasApi": <boolean>,
    "apiType": "<REST|GraphQL|CSV feed|XML feed|null>",
    "feedUrl": "<URL or null>",
    "documentation": "<URL or null>"
  },
  "requirements": {
    "minimumTraffic": "<e.g. 1000 monthly visitors or null>",
    "contentRestrictions": ["list of restrictions"],
    "geoRestrictions": ["list of country/region restrictions"],
    "approvalProcess": "<automatic|manual review|application required|null>"
  },
  "contact": {
    "affiliateManagerEmail": "<email or null>",
    "affiliateManagerName": "<name or null>",
    "applicationUrl": "<URL or null>",
    "supportUrl": "<URL or null>"
  },
  "verticalData": {
    <key>: <value as string>
  },
  "confidence": {
    "overall": <0.0-1.0>,
    "perField": {
      "commissionRates": <0.0-1.0>,
      "cookieDuration": <0.0-1.0>,
      "paymentTerms": <0.0-1.0>,
      "dataAccess": <0.0-1.0>,
      "requirements": <0.0-1.0>,
      "contact": <0.0-1.0>
    }
  }
}

${focusFields.length > 0 ? `Focus especially on extracting: ${focusFields.join(", ")}` : ""}
${verticalTerms.length > 0 ? `Also look for these vertical-specific terms and include them in verticalData: ${verticalTerms.join(", ")}` : ""}

${prospect.network ? `This program is on the ${prospect.network} network.` : ""}
${prospect.commissionPreview ? `Preview commission info: ${prospect.commissionPreview}` : ""}

IMPORTANT:
- Only extract information that is explicitly stated or strongly implied in the page content.
- Do NOT fabricate information. If something is not mentioned, use null.
- For commission rates, capture ALL tiers/types mentioned (base rate, bonuses, tiered rates).
- For cookie duration, always include the raw text as well as the parsed days value.
- Return ONLY the JSON object, no markdown code fences or extra text.`;
  }

  // ----- Response parsing -----

  private parseExtractionResponse(
    response: RawExtractionResponse,
    prospectId: string,
    sourceUrls: string[],
  ): ExtractedProfile {
    return {
      prospectId,

      commissionRates: (response.commissionRates ?? []).map((r) => ({
        type: r.type ?? "percentage",
        value: r.value ?? "",
        conditions: r.conditions ?? undefined,
      })),

      cookieDuration: {
        days: response.cookieDuration?.days ?? null,
        raw: response.cookieDuration?.raw ?? "",
      },

      paymentTerms: {
        minimumPayout: response.paymentTerms?.minimumPayout ?? null,
        paymentFrequency: response.paymentTerms?.paymentFrequency ?? null,
        paymentMethods: response.paymentTerms?.paymentMethods ?? [],
      },

      dataAccess: {
        hasApi: response.dataAccess?.hasApi ?? false,
        apiType: response.dataAccess?.apiType ?? null,
        feedUrl: response.dataAccess?.feedUrl ?? null,
        documentation: response.dataAccess?.documentation ?? null,
      },

      requirements: {
        minimumTraffic: response.requirements?.minimumTraffic ?? null,
        contentRestrictions: response.requirements?.contentRestrictions ?? [],
        geoRestrictions: response.requirements?.geoRestrictions ?? [],
        approvalProcess: response.requirements?.approvalProcess ?? null,
      },

      contact: {
        affiliateManagerEmail: response.contact?.affiliateManagerEmail ?? null,
        affiliateManagerName: response.contact?.affiliateManagerName ?? null,
        applicationUrl: response.contact?.applicationUrl ?? null,
        supportUrl: response.contact?.supportUrl ?? null,
      },

      verticalData: response.verticalData ?? {},

      confidence: {
        overall: clamp(response.confidence?.overall ?? 0.5, 0, 1),
        perField: Object.fromEntries(
          Object.entries(response.confidence?.perField ?? {}).map(([k, v]) => [
            k,
            clamp(typeof v === "number" ? v : 0.5, 0, 1),
          ]),
        ),
      },

      extractedAt: new Date(),
      sourceUrls,
      screenshots: [],
    };
  }
}

// ----- Helper types / constants -----

/** Raw shape returned by the AI (before normalization). */
interface RawExtractionResponse {
  commissionRates?: Array<{ type?: string; value?: string; conditions?: string }>;
  cookieDuration?: { days?: number | null; raw?: string };
  paymentTerms?: {
    minimumPayout?: string | null;
    paymentFrequency?: string | null;
    paymentMethods?: string[];
  };
  dataAccess?: {
    hasApi?: boolean;
    apiType?: string | null;
    feedUrl?: string | null;
    documentation?: string | null;
  };
  requirements?: {
    minimumTraffic?: string | null;
    contentRestrictions?: string[];
    geoRestrictions?: string[];
    approvalProcess?: string | null;
  };
  contact?: {
    affiliateManagerEmail?: string | null;
    affiliateManagerName?: string | null;
    applicationUrl?: string | null;
    supportUrl?: string | null;
  };
  verticalData?: Record<string, string>;
  confidence?: {
    overall?: number;
    perField?: Record<string, number>;
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** JSON schema hint sent to the AI for structured output. */
const EXTRACTION_JSON_SCHEMA = JSON.stringify({
  type: "object",
  properties: {
    commissionRates: {
      type: "array",
      items: {
        type: "object",
        properties: {
          type: { type: "string" },
          value: { type: "string" },
          conditions: { type: "string" },
        },
      },
    },
    cookieDuration: {
      type: "object",
      properties: {
        days: { type: ["number", "null"] },
        raw: { type: "string" },
      },
    },
    paymentTerms: {
      type: "object",
      properties: {
        minimumPayout: { type: ["string", "null"] },
        paymentFrequency: { type: ["string", "null"] },
        paymentMethods: { type: "array", items: { type: "string" } },
      },
    },
    dataAccess: {
      type: "object",
      properties: {
        hasApi: { type: "boolean" },
        apiType: { type: ["string", "null"] },
        feedUrl: { type: ["string", "null"] },
        documentation: { type: ["string", "null"] },
      },
    },
    requirements: {
      type: "object",
      properties: {
        minimumTraffic: { type: ["string", "null"] },
        contentRestrictions: { type: "array", items: { type: "string" } },
        geoRestrictions: { type: "array", items: { type: "string" } },
        approvalProcess: { type: ["string", "null"] },
      },
    },
    contact: {
      type: "object",
      properties: {
        affiliateManagerEmail: { type: ["string", "null"] },
        affiliateManagerName: { type: ["string", "null"] },
        applicationUrl: { type: ["string", "null"] },
        supportUrl: { type: ["string", "null"] },
      },
    },
    verticalData: { type: "object" },
    confidence: {
      type: "object",
      properties: {
        overall: { type: "number" },
        perField: { type: "object" },
      },
    },
  },
});
