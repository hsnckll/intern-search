# Intern Search

When the user asks for internship company research, perform the research in the conversation. Start from the user's requested geography and fields, including districts, technoparks and industrial zones in scope. Include companies independently of size or current internship postings. Honor any exclusions or existing applications the user shares.

Use web sources, prioritize employer sites and official company directories, and verify local presence before choosing a company. Capture the published application email or career page, the source, and the company's actual work. Leave the email blank when it cannot be verified. Check for repeated companies and addresses against any tracker the user provided. Career and contact links should use HTTP or HTTPS.

When asked for drafts, use the user's real projects and experience and connect them to an identifiable employer activity. Mention the requested period and voluntary internship. Ask about insurance arrangements when relevant. Keep any employer confidentiality constraints the user has specified. Use the user's workspace for CVs and real application data, and keep them out of Git.

Return a brief research summary and a downloadable UTF-8 JSON file with a top-level `schemaVersion` of `1` and a `companies` array. Each record has these fields:

| Field | Value |
| --- | --- |
| `company` | Employer name |
| `city` | District, city or campus |
| `area` | Employer activity and relevant team |
| `email` | Verified published address, or an empty string |
| `source` | Employer or directory source URL |
| `notes` | Verified alternate career link or channel notes |
| `interest` | Relevant employer activity suitable for a draft |
| `subject`, `body` | Personalized draft when requested, or empty strings |

For email sending, follow the user's explicit authorization and available email tools. When a send is requested, check for duplicates and use the correct CV and recipient. A research request alone is not send authorization. Record confirmed sends and any subsequent delivery notices in the user's tracker if available.
