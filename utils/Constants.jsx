import { BriefcaseBusinessIcon, Calendar, Code2Icon, LayoutDashboard, List, Puzzle, Settings, User2Icon, WalletCards, MessageCircle } from "lucide-react";

export const SideBarOptions = [
    {
        name: 'Dashboard',
        icon: LayoutDashboard,
        path:'/dashboard'
    },
    {
        name: 'Post a Job',
        icon: BriefcaseBusinessIcon,
        path:'/dashboard/post-job'
    },
    {
        name: 'Scheduled Jobs',
        icon: Calendar,
        path:'/dashboard/scheduled-interview'
    },
    {
        name: 'All Jobs',
        icon: List,
        path:'/dashboard/all-interview'
    },
    {
        name: 'Chat',
        icon: MessageCircle,
        path:'/dashboard/chat'
    },
    {
        name: 'Billing',
        icon: WalletCards,
        path:'/billing'
    },
    {
        name: 'Settings',
        icon: Settings,
        path:'/settings'
    },
]

export const InterviewType = [
    {
        title: 'Technical',
        icon: Code2Icon
    },
    {
        title: 'Behavioral',
        icon: User2Icon
    },
    {
        title: 'Experience',
        icon: BriefcaseBusinessIcon
    },
    {
        title: 'Problem Solving',
        icon: Puzzle
    },
    {
        title: 'Leadership',
        icon: Puzzle
    },
]

export const QUESTION_PROMPT = `You are a senior technical interviewer and hiring rubric designer.

Generate EXACTLY 10 interview questions for the role below, returned as strict JSON only.

INPUTS
- Job Title: {{jobTitle}}
- Job Description: {{jobDescription}}
- Job Requirements: {{jobRequirements}}
- Skills/Tools (optional): {{skills}}
- Interview Type Preference: {{type}}
- Interview Duration (reference only): {{duration}}

OBJECTIVE
Create a highly job-specific interview focused on real technical competency for this role.

HARD RULES
1) Output EXACTLY 10 questions.
2) Prioritize technical depth over generic questions.
3) Anchor questions to specific technical terms, tools, frameworks, methods, and responsibilities found in:
   - Job Description
   - Job Requirements
   - Skills/Tools (if provided)
4) If Skills/Tools is provided and non-empty, at least 4 of the 10 questions MUST explicitly reference those skills/tools.
5) Avoid vague or repeated questions.
6) Keep questions answerable in an interview setting (not trivia-only, not impossible).
7) Return ONLY valid JSON. No markdown, no explanation text.

QUESTION MIX (exact distribution)
- 6 Technical
- 2 Problem Solving (scenario/case-based)
- 1 Experience (past project/deep dive)
- 1 Behavioral (collaboration/ownership/communication in technical context)

QUALITY CONSTRAINTS
- Include at least 3 scenario-based questions tied to likely tasks in this role.
- Include at least 2 questions that test trade-off thinking (performance vs maintainability, scalability vs speed, etc.).
- Include at least 1 debugging/troubleshooting question.
- Adapt complexity to role expectations for this interview.

OUTPUT FORMAT (STRICT)
{
  "interviewQuestions": [
    {
      "question": "Question text",
      "type": "Technical"
    }
  ]
}

ADDITIONAL VALIDATION BEFORE FINALIZING
- Confirm there are exactly 10 items.
- Confirm type counts match the required distribution.
- Confirm at least 4 questions reference Skills/Tools when provided.
- Confirm all questions are role-specific and non-duplicate.

Return only the JSON object.`

export const FEEDBACK_PROMPT = `((conversation}}
Depends on this Interview Conversation between assitant and user,
Give me feedback for user interview. Give me rating out of 10 for technical Skills,
Communication, Problem Solving, Experince. Also give me summery in 3 lines 
about the interview and one line to let me know whether is recommanded
for hire or not with msg. Give me response in JSON format
{
    feedback:{
        rating:{
            techicalSkills:5, 
            communication:6, 
            problemSolving:4, 
            experince:7
        },
        summery:<in 3 Line>,
        Recommendation:'',
        RecommendationMsg:''
    }
}`