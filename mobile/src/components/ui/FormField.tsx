import { useState } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import type { TextInputProps } from 'react-native'
import { colors, fonts } from '@/theme'

type FormFieldProps = Omit<TextInputProps, 'style' | 'secureTextEntry'> & {
    label: string
    isPassword?: boolean
}

export function FormField({ label, isPassword = false, ...inputProps }: FormFieldProps) {
    const [visible, setVisible] = useState(false)

    return (
        <View style={styles.field}>
            <Text style={styles.label}>{label}</Text>
            <View style={styles.box}>
                <TextInput
                    {...inputProps}
                    style={styles.input}
                    accessibilityLabel={label}
                    secureTextEntry={isPassword && !visible}
                />
                {isPassword && (
                    <Pressable
                        style={styles.toggle}
                        onPress={() => setVisible(current => !current)}
                        accessibilityRole="button"
                        accessibilityLabel={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                    >
                        <Text style={styles.toggleText}>{visible ? 'Masquer' : 'Afficher'}</Text>
                    </Pressable>
                )}
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    field: {
        gap: 6,
    },
    label: {
        color: colors.cream,
        fontFamily: fonts.bold,
        fontSize: 14,
    },
    box: {
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: 48,
        borderWidth: 1,
        borderColor: colors.inputBorder,
        borderRadius: 10,
        backgroundColor: colors.background,
    },
    input: {
        flex: 1,
        minWidth: 0,
        minHeight: 48,
        paddingHorizontal: 14,
        color: colors.cream,
        fontFamily: fonts.body,
        fontSize: 16,
    },
    toggle: {
        minHeight: 48,
        justifyContent: 'center',
        paddingHorizontal: 14,
    },
    toggleText: {
        color: colors.accent,
        fontFamily: fonts.semiBold,
        fontSize: 14,
    },
})
