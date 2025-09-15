import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'exercise',
  title: 'Exercise',
  type: 'document',
  icon: () => '🏋️',
  fields: [
    defineField({
      name: 'name',
      title: 'Exercise Name',
      description: 'The name of the exercise (e.g., Push-ups, Squats, Bench Press)',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      description: 'Detailed instructions on how to perform this exercise',
      type: 'text',
      rows: 4,
    }),
    defineField({
      name: 'difficulty',
      title: 'Difficulty Level',
      description: 'How challenging this exercise is for beginners',
      type: 'string',
      options: {
        list: [
          {title: 'Beginner', value: 'beginner'},
          {title: 'Intermediate', value: 'intermediate'},
          {title: 'Advanced', value: 'advanced'},
        ],
        layout: 'radio',
      },
      initialValue: 'beginner',
    }),
    defineField({
      name: 'image',
      title: 'Exercise Image',
      description: 'Visual demonstration of the exercise form',
      type: 'image',
      fields: [
        defineField({
          name: 'alt',
          title: 'Alt Text',
          description: 'Describe the exercise position shown in the image for accessibility',
          type: 'string',
        }),
      ],
    }),
    defineField({
      name: 'videoUrl',
      title: 'Video URL',
      description: 'Optional video demonstration of the exercise (YouTube, Vimeo, etc.)',
      type: 'url',
    }),
    defineField({
      name: 'isActive',
      title: 'Active Exercise',
      description: 'Whether this exercise is currently available for workouts',
      type: 'boolean',
      initialValue: true,
    }),
  ],
  preview: {
    select: {media: 'image', title: 'name', subtitle: 'difficulty'},
  },
})
