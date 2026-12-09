import * as SecureStore from "expo-secure-store"

const TOKEN_KEY = "lamborghini.session-token"

// O token fica no Keychain (iOS) ou no Keystore (Android), nunca em armazenamento comum
export function readToken() {
    return SecureStore.getItemAsync(TOKEN_KEY)
}

export function saveToken(token: string) {
    return SecureStore.setItemAsync(TOKEN_KEY, token)
}

export function clearToken() {
    return SecureStore.deleteItemAsync(TOKEN_KEY)
}
