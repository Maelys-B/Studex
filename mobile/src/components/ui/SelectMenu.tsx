import { useState } from 'react'
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native'
import { colors, fonts } from '@/theme'

export type SelectOption<T extends string> = {
    value: T
    label: string
}

type SelectMenuProps<T extends string> = {
    title: string
    options: SelectOption<T>[]
    value: T
    onChange: (value: T) => void
}

export function SelectMenu<T extends string>({ title, options, value, onChange }: SelectMenuProps<T>) {
    const [open, setOpen] = useState(false)
    const current = options.find(option => option.value === value)
    const close = () => setOpen(false)

    const choose = (next: T) => {
        onChange(next)
        close()
    }

    return (
        <>
            <Pressable
                style={({ pressed }) => [styles.trigger, pressed && styles.pressed]}
                onPress={() => setOpen(true)}
                accessibilityRole="button"
                accessibilityLabel={`${title} : ${current?.label}`}
            >
                <Text style={styles.triggerText} numberOfLines={1}>{current?.label}</Text>
                <View style={styles.arrow} />
            </Pressable>
            {open && (
                <Modal transparent animationType="fade" onRequestClose={close} statusBarTranslucent navigationBarTranslucent>
                    <View style={styles.backdrop}>
                        <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityRole="button" accessibilityLabel="Fermer le menu" />
                        <View style={styles.menu}>
                            <Text style={styles.title}>{title}</Text>
                            {options.map(option => {
                                const selected = option.value === value
                                return (
                                    <Pressable
                                        key={option.value}
                                        style={({ pressed }) => [styles.option, selected && styles.optionSelected, pressed && styles.pressed]}
                                        onPress={() => choose(option.value)}
                                        accessibilityRole="button"
                                        accessibilityState={{ selected }}
                                    >
                                        <Text style={[styles.optionText, selected && styles.optionTextSelected]}>{option.label}</Text>
                                    </Pressable>
                                )
                            })}
                        </View>
                    </View>
                </Modal>
            )}
        </>
    )
}

const styles = StyleSheet.create({
    trigger: {
        flex: 1,
        minHeight: 44,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 16,
        borderWidth: 1,
        borderColor: colors.panelBorder,
        borderRadius: 999,
        backgroundColor: colors.background,
    },
    triggerText: {
        flex: 1,
        color: colors.cream,
        fontFamily: fonts.semiBold,
        fontSize: 14,
    },
    arrow: {
        width: 8,
        height: 8,
        marginTop: -4,
        borderRightWidth: 2,
        borderBottomWidth: 2,
        borderColor: colors.accent,
        transform: [{ rotate: '45deg' }],
    },
    pressed: {
        opacity: 0.6,
    },
    backdrop: {
        flex: 1,
        justifyContent: 'center',
        padding: 32,
        backgroundColor: 'rgba(10, 13, 26, 0.75)',
    },
    menu: {
        gap: 4,
        padding: 14,
        borderWidth: 1,
        borderColor: colors.panelBorder,
        borderRadius: 20,
        backgroundColor: colors.surface,
    },
    title: {
        paddingHorizontal: 14,
        paddingBottom: 6,
        color: colors.cream,
        fontFamily: fonts.title,
        fontSize: 20,
        lineHeight: 28,
    },
    option: {
        minHeight: 46,
        justifyContent: 'center',
        paddingHorizontal: 14,
        borderRadius: 12,
    },
    optionSelected: {
        backgroundColor: colors.accent,
    },
    optionText: {
        color: colors.cream,
        fontFamily: fonts.semiBold,
        fontSize: 16,
    },
    optionTextSelected: {
        color: colors.background,
        fontFamily: fonts.bold,
    },
})
