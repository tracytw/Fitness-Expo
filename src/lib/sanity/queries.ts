// Sanity / Docs / Platform / APIs and SDKs / TYPESCRIPT / Generating types
//【Sanity TypeGen / Automatic Sanity Client type inference】https://www.sanity.io/docs/apis-and-sdks/sanity-typegen#k47494ab9257c

import { defineQuery } from "groq";

export const ALL_EXERCISES = defineQuery(`
    *[_type == "exercise"]`);

export const EXERCISE_BY_ID = defineQuery(`
    *[_type == "exercise" && _id == $id][0]
    `);

export const WORKOUTS_BY_USER_ID = defineQuery(`
    *[_type == "workout" && userId == $userId] 
        | order(date desc) {
            ...,
            exercises[]{
                ...,
                exercise ->
            }
            }
    `);

export const WORKOUT_BY_WORKOUT_ID = defineQuery(`
    *[_type == "workout" && _id == $id][0]{
        ...,
        exercises[]{
            ...,
            exercise ->
        }
        }
    `);
