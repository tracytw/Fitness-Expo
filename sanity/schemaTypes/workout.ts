import {defineArrayMember, defineField, defineType} from 'sanity'
import exercise from './exercise'

export default defineType({
  name: 'workout',
  title: 'Workout',
  type: 'document',
  icon: () => '💪',
  fields: [
    defineField({
      name: 'userId',
      title: 'User ID',
      description: 'Clerk User ID of the user who performed this workout',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'date',
      title: 'Workout Date',
      description: 'When this workout was performed',
      type: 'datetime',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'duration',
      title: 'Duration (seconds)',
      description: 'How long the workout lasted in seconds',
      type: 'number',
      validation: (Rule) => Rule.min(1),
    }),
    defineField({
      name: 'exercises',
      title: 'Exercises',
      description: 'The exercises performed in this workout',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'workoutExercise',
          title: 'Workout Exercise',
          type: 'object',
          fields: [
            defineField({
              name: 'exercise',
              title: 'Exercise',
              description: 'The exercise that was performed',
              type: 'reference',
              to: [{type: 'exercise'}],
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'sets',
              title: 'Sets',
              description: 'All the sets performed for this exercise',
              type: 'array',
              of: [
                defineArrayMember({
                  type: 'object',
                  name: 'set',
                  title: 'Set',
                  fields: [
                    defineField({
                      name: 'reps',
                      title: 'Reps',
                      description: 'How many repetitions were completed',
                      type: 'number',
                      validation: (Rule) => Rule.required().min(1).max(100),
                    }),
                    defineField({
                      name: 'weight',
                      title: 'Weight',
                      description: 'Amount of weight used for this set',
                      type: 'number',
                      validation: (Rule) => Rule.min(0),
                    }),
                    defineField({
                      name: 'weightUnit',
                      title: 'Weight Unit',
                      description: 'Unit of measurement for weight',
                      type: 'string',
                      options: {
                        list: [
                          {title: 'Pounds (lbs)', value: 'lbs'},
                          {title: 'Kilograms (kg)', value: 'kg'},
                        ],
                      },
                      initialValue: 'kg',
                    }),
                  ],
                  preview: {
                    select: {reps: 'reps', weight: 'weight', unit: 'weightUnit'},
                    prepare({reps, weight, unit}) {
                      const title = weight ? `${reps} reps @ ${weight} ${unit}` : `${reps} reps`
                      return {title}
                    },
                  },
                }),
              ],
              validation: (Rule) => Rule.min(1),
            }),
          ],
          preview: {
            select: {media: 'exercise.image', title: 'exercise.name', sets: 'sets'},
            prepare({media, title, sets}) {
              const setsLength = Array.isArray(sets) ? sets.length : 0
              return {
                media,
                title,
                subtitle: `${setsLength} sets`,
              }
            },
          },
        }),
      ],
      validation: (Rule) => Rule.min(1),
    }),
  ],
  preview: {
    select: {date: 'date', duration: 'duration', exercises: 'exercises'},
    prepare({date, duration, exercises}) {
      const formattedDate = new Date(date).toLocaleDateString() || 'No Date'
      const exercisesLength = Array.isArray(exercises) ? exercises.length : 0
      const subtitle = duration
        ? `${exercisesLength} exercises • ${Math.floor(duration / 60)} min`
        : `${exercisesLength} exercises`
      return {title: `Workout - ${formattedDate}`, subtitle}
    },
  },
  orderings: [
    {title: 'Date (newest first)', name: 'dateDesc', by: [{field: 'date', direction: 'desc'}]},
    {title: 'Date (oldest first)', name: 'dateAsc', by: [{field: 'date', direction: 'asc'}]},
  ],
})
