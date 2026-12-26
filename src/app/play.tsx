import { useAccount } from "@/lib/account";
import { finished, loadProgress, saveProgress } from "@/lib/progress";
import { useLocalSearchParams, router} from "expo-router";
import { useEffect, useRef, useState } from "react";
import { useVideoPlayer, VideoView } from "expo-video";
import { movieUrl } from "@/lib/api";
import { useEventListener } from "expo";
import { View , StyleSheet} from "react-native";
import { StatusBar } from "expo-status-bar";

// Play plays one movie from where the user stopped. An mp4 comes as is and the player seeks in
// it; any other file comes through ffmpeg as HLS that already begins at `start`, so the real
// time there is start + currentTime.
export default function Play(){
    const account = useAccount();
    const {id , ext , duration} = useLocalSearchParams<{id: string ; ext : string; duration:string}>();
    const direct = ext === "mp4";

    // start: where to begin, the saved place unless the movie was finished. Read once.
    const [start]= useState(()=>{
        const p = loadProgress()[id];
        return p && !finished(p) ? Math.floor(p.time) : 0 ;
    });

    const offset = direct ? 0 : start ;
    const player = useVideoPlayer(movieUrl(account , id ,ext ,offset), (p)=> p.play());

    // an mp4 jumps to the saved place once it is ready (seeking before that is lost)
    const seeked = useRef(false);
    useEventListener(player , "statusChange" , ({status})=>{
        if(status === "readyToPlay" && !seeked.current){
            seeked.current = true;
            if (direct && start > 0) player.currentTime = start ;
        }
    });

    function length(): number {
        const known = Number(duration);
        return known > 0 ? known : player.duration;
    }

    useEffect(()=>{
        const timer = setInterval(()=>{
            saveProgress(id , offset + player.currentTime , length());
        } , 5000);
        return ()=> clearInterval(timer);
    });

    useEventListener(player , "playToEnd" , ()=>{
        saveProgress(id , length() , length());
        router.back();
    });

    return (
        <View style = {styles.screen}>
            <StatusBar hidden />
            <VideoView 
                player={player}
                style= {styles.video}
                nativeControls
                contentFit="contain"
                fullscreenOptions={{enable:true}}
            
            />

        </View>
    )

}
const styles = StyleSheet.create({
    screen :{ flex : 1 , backgroundColor:"#000" , justifyContent:"center"},
    video :{width: "100%" , aspectRatio: 16 / 9 }
});