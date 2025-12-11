import { StyleSheet } from 'react-native'
import React from 'react'
import { Tabs } from 'expo-router'
import Tabbar from '@/components/ui/Tabbar'

const _layout = () => {
    return (
        <Tabs
            tabBar={props => <Tabbar {...props} />}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: "Home",
                    headerShown: false,
                }}
            />
            <Tabs.Screen
                name="Search"
                options={{
                    title: "Search",
                    headerShown: false,
                }}
            />
            <Tabs.Screen
                name="wallpaper"
                options={{
                    title: "Wallpaper",
                    headerShown: false,
                }}
            />
            <Tabs.Screen
                name="Setting"
                options={{
                    title: "Setting",
                    headerShown: false,
                }}
            />
        </Tabs>
    )
}

export default _layout

const styles = StyleSheet.create({})