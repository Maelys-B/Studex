import type { ImageSourcePropType } from 'react-native'

const cards = require.context('../../../src/features/boosters/assets', true, /cards_\w+[\\/][^\\/]+\.webp$/)
const avatarParts = require.context('../../../src/features/creation-card/assets/avatar', false, /\.webp$/)
const talents = require.context('../../../src/features/creation-card/assets/talents', false, /\.webp$/)

function indexByName(context: typeof cards): Map<string, ImageSourcePropType> {
    return new Map(context.keys().map(path => {
        const name = path.slice(path.lastIndexOf('/') + 1)
        const image: unknown = context(path)
        const source = typeof image === 'object' && image !== null && 'default' in image ? image.default : image
        return [name, source as ImageSourcePropType]
    }))
}

const cardImages = indexByName(cards)
const avatarImages = indexByName(avatarParts)
const talentImages = indexByName(talents)

export const getCardImage = (fileName: string | null) => fileName ? cardImages.get(fileName) : undefined

export const getAvatarImage = (partName: string) => avatarImages.get(`${partName}.webp`)

export const getTalentImage = (talent: string) => talentImages.get(`${talent}.webp`)

export const countAvatarImages = (prefix: string) =>
    [...avatarImages.keys()].filter(name => name.startsWith(`${prefix}_`)).length
