import { useState } from 'react'
import type { ReactNode } from 'react'
import { KeyboardAvoidingView, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import type { GestureResponderEvent } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Button } from '@/components/ui/Button'
import { hexToRgb, hsvToRgb, rgbToHex, rgbToHsv } from '@/services/colorConversion'
import type { Hsv, Rgb } from '@/services/colorConversion'
import { colors, fonts } from '@/theme'

const HUE_GRADIENT = 'linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)'

const CHANNELS: { key: keyof Rgb, label: string, name: string }[] = [
    { key: 'r', label: 'R', name: 'Rouge' },
    { key: 'g', label: 'V', name: 'Vert' },
    { key: 'b', label: 'B', name: 'Bleu' },
]

type ColorPickerProps = {
    label: string
    value: string
    onChange: (color: string) => void
}

export function ColorPicker({ label, value, onChange }: ColorPickerProps) {
    const [open, setOpen] = useState(false)

    return (
        <>
            <Pressable
                style={({ pressed }) => [styles.trigger, pressed && styles.pressed]}
                onPress={() => setOpen(true)}
                accessibilityRole="button"
                accessibilityLabel={`${label} : choisir une couleur`}
            >
                <Text style={styles.label}>{label}</Text>
                <View style={[styles.current, { backgroundColor: value }]} />
            </Pressable>
            {open && <ColorSheet label={label} value={value} onChange={onChange} onClose={() => setOpen(false)} />}
        </>
    )
}

function ColorSheet({ label, value, onChange, onClose }: ColorPickerProps & { onClose: () => void }) {
    const insets = useSafeAreaInsets()
    const [hsv, setHsv] = useState(() => rgbToHsv(hexToRgb(value)))
    const rgb = hexToRgb(value)

    const changeHsv = (changes: Partial<Hsv>) => {
        const next = { ...hsv, ...changes }
        setHsv(next)
        onChange(rgbToHex(hsvToRgb(next)))
    }

    const changeChannel = (key: keyof Rgb, text: string) => {
        const channel = Math.min(255, Number(text.replace(/\D/g, '')))
        const next = { ...rgb, [key]: channel }
        setHsv(rgbToHsv(next))
        onChange(rgbToHex(next))
    }

    return (
        <Modal transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
            <KeyboardAvoidingView style={styles.screen} behavior="padding">
                <Pressable style={styles.outside} onPress={onClose} accessibilityRole="button" accessibilityLabel="Fermer la palette" />
                <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
                    <Text style={styles.title}>{label}</Text>
                    <TouchArea
                        style={[styles.square, { backgroundColor: rgbToHex(hsvToRgb({ h: hsv.h, s: 1, v: 1 })) }]}
                        label="Intensité et luminosité"
                        onTouch={(x, y) => changeHsv({ s: x, v: 1 - y })}
                    >
                        <View style={[StyleSheet.absoluteFill, styles.saturation]} />
                        <View style={[StyleSheet.absoluteFill, styles.brightness]} />
                        <View style={[styles.cursor, { left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, backgroundColor: value }]} />
                    </TouchArea>
                    <TouchArea style={styles.hue} label="Teinte" onTouch={x => changeHsv({ h: Math.min(359.9, x * 360) })}>
                        <View style={[styles.cursor, styles.hueCursor, { left: `${(hsv.h / 360) * 100}%` }]} />
                    </TouchArea>
                    <View style={styles.channels}>
                        {CHANNELS.map(({ key, label: letter, name }) => (
                            <View key={key} style={styles.channel}>
                                <Text style={styles.label}>{letter}</Text>
                                <TextInput
                                    style={styles.input}
                                    value={String(rgb[key])}
                                    onChangeText={text => changeChannel(key, text)}
                                    keyboardType="number-pad"
                                    maxLength={4}
                                    selectTextOnFocus
                                    accessibilityLabel={`${name}, de 0 à 255`}
                                />
                            </View>
                        ))}
                    </View>
                    <Button label="Terminé" onPress={onClose} />
                </View>
            </KeyboardAvoidingView>
        </Modal>
    )
}

type TouchAreaProps = {
    style: object
    label: string
    onTouch: (x: number, y: number) => void
    children: ReactNode
}

function TouchArea({ style, label, onTouch, children }: TouchAreaProps) {
    const [size, setSize] = useState({ width: 1, height: 1 })
    const ratio = (position: number, length: number) => Math.min(1, Math.max(0, position / length))
    const handleTouch = ({ nativeEvent }: GestureResponderEvent) =>
        onTouch(ratio(nativeEvent.locationX, size.width), ratio(nativeEvent.locationY, size.height))

    return (
        <View
            style={style}
            accessibilityLabel={label}
            onLayout={({ nativeEvent }) => setSize(nativeEvent.layout)}
            onStartShouldSetResponder={() => true}
            onMoveShouldSetResponder={() => true}
            onResponderTerminationRequest={() => false}
            onResponderGrant={handleTouch}
            onResponderMove={handleTouch}
        >
            <View style={StyleSheet.absoluteFill} pointerEvents="none">{children}</View>
        </View>
    )
}

const styles = StyleSheet.create({
    trigger: {
        minHeight: 48,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
    },
    pressed: {
        opacity: 0.6,
    },
    label: {
        color: colors.cream,
        fontFamily: fonts.bold,
        fontSize: 15,
    },
    current: {
        width: 96,
        height: 40,
        borderWidth: 2,
        borderColor: colors.cream,
        borderRadius: 10,
    },
    screen: {
        flex: 1,
    },
    outside: {
        flex: 1,
    },
    sheet: {
        gap: 14,
        paddingTop: 14,
        paddingHorizontal: 20,
        borderTopWidth: 1,
        borderColor: colors.panelBorder,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        backgroundColor: colors.surface,
    },
    title: {
        color: colors.cream,
        fontFamily: fonts.title,
        fontSize: 20,
        lineHeight: 28,
    },
    square: {
        height: 150,
        borderRadius: 12,
    },
    saturation: {
        borderRadius: 12,
        backgroundImage: 'linear-gradient(to right, #ffffff, rgba(255, 255, 255, 0))',
    },
    brightness: {
        borderRadius: 12,
        backgroundImage: 'linear-gradient(to bottom, rgba(0, 0, 0, 0), #000000)',
    },
    hue: {
        height: 28,
        borderRadius: 14,
        backgroundImage: HUE_GRADIENT,
    },
    cursor: {
        position: 'absolute',
        width: 26,
        height: 26,
        marginTop: -13,
        marginLeft: -13,
        borderWidth: 3,
        borderColor: '#fff',
        borderRadius: 13,
        boxShadow: '0 0 3px rgba(0, 0, 0, 0.8)',
    },
    hueCursor: {
        top: 14,
    },
    channels: {
        flexDirection: 'row',
        gap: 12,
    },
    channel: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    input: {
        flex: 1,
        minWidth: 0,
        minHeight: 44,
        borderWidth: 1,
        borderColor: colors.inputBorder,
        borderRadius: 10,
        backgroundColor: colors.background,
        color: colors.cream,
        fontFamily: fonts.semiBold,
        fontSize: 16,
        textAlign: 'center',
    },
})
