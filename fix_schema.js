import fs from "node:fs";
let schema = fs.readFileSync('prisma/schema.prisma', 'utf8');

// 1. Ensure EnrichedQuestionAttempt is correct and mapped
const enrichedModel = `model EnrichedQuestionAttempt {
  id                   String   @id @default(cuid())
  attemptId            String
  questionId           String
  userId               String?
  instituteId          String?
  isCorrect            Boolean
  timeTakenSeconds     Int?
  selectedOptionIndex  Int?
  confidenceFlag       String?  // 'blind_guess', 'quick', 'normal', 'slow'
  attemptSequence      Int?
  flagForReview        Boolean  @default(false)
  errorType            String?  // 'conceptual_gap', 'silly_mistake', 'time_pressure', 'blind_guess', 'trap_answer'
  createdAt            DateTime @default(now())

  attempt              Attempt   @relation(fields: [attemptId], references: [id], onDelete: Cascade)
  question             Question  @relation(fields: [questionId], references: [id], onDelete: Cascade)
  institute            Institute? @relation(fields: [instituteId], references: [id])
  user                 User?      @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([attemptId])
  @@index([questionId])
  @@map("enriched_question_attempts")
}`;

schema = schema.replace(/model EnrichedQuestionAttempt \{[\s\S]*?\}/, enrichedModel);

// 2. Remove any remaining enriched_question_attempts models (just in case sed missed some)
schema = schema.replace(/model enriched_question_attempts \{[\s\S]*?\}/g, '');

// 3. Remove the relation field in Attempt if it still exists
schema = schema.replace(/\s+enriched_question_attempts enriched_question_attempts\[\]/g, '');

// 4. Add the back-relation in User
if (!schema.includes('enrichedAttempts    EnrichedQuestionAttempt[]')) {
    schema = schema.replace(/model User \{([\s\S]*?)\}/, (match, p1) => {
        return `model User {${p1}  enrichedAttempts    EnrichedQuestionAttempt[]\n}`;
    });
}

fs.writeFileSync('prisma/schema.prisma', schema);
