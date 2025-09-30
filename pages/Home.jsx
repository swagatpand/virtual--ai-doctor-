import React, { useState } from 'react'
import { userDataContext } from '../context/UserContext'
import { useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useRef } from 'react'
import aiImg from "../assets/ai.gif"
import userImg from "../assets/ai.gif"
import {CgMenuRight} from "react-icons/cg"
import {RxCross1} from "react-icons/rx"

function Home() {
  const {userData,serverUrl,setUserData,getGeminiResponse}=useContext(userDataContext)
  const navigate=useNavigate()
  const [listening,setListening]=useState(false)
  const [userText,setUserText]=useState("")
  const [aiText,setAiText]=useState("")
  const isSpeakingRef=useRef(false)
  const recognitionRef=useRef(null)
  const isRecognizingRef=useRef(false)
  const synth=window.SpeechSynthesis
  const [ham,setHam]=useState(false)

  const handleLogout=async()=>{
    try {
      const result =await axios.get(`${serverUrl}/api/auth/logout`,{withCredentials:true})
      setUserData(null)
      navigate("/signin")
    } catch (error) {
      console.log(error)
      setUserData(null)
    }
  }

  const startRecoginition=()=>{
    try {
      recognitionRef.current?.start()
      setListening(true)

    } catch (error) {
      if(!error.message.includes("start")){
        console.error("Recognition error",error)
      }
    }
  }
  const speak=(text)=>{
    const utterence=new SpeechSynthesisUtterance(text)
    utterence.lang='hi-IN';
    const voices=window.speechSynthesis.getVoices()

    const hindiVoice=voices.find(v=>v.lang ==="hi-IN");
    if(hindiVoice){
      utterence=hindiVoice
    }
    isSpeakingRef.current=true
    utterance.onend=()=>{
      setAiText("")
      isSpeakingRef.current=false
      //startRecoginition() 
      //recognitionRef.current?.start()
      setTimeout(()=>{
        startRecoginition()
      },800)
    }
    synth.cancel()
    synth.speak(utterence)
     
  }
  const handleCommand=(data)=>{
    const {type,userInput,response}=data
    speak(response);

    if(type==='google-search'){
      const query=encodeURIComponent(userInput)
      window.open(`https://www.google.com/search?q=${query}`)
    }
    if(type==='google-search'){
      const query=encodeURIComponent(userInput)
      window.open(`https://www.google.com/search?q=${query}`,'_blank');
    }
    if(type==='calculator-open'){
      const query=encodeURIComponent(userInput)
      window.open(`https://www.google.com/search?q=calculator`,'_blank');
    }
    if(type==='instagram-open'){
      const query=encodeURIComponent(userInput)
      window.open(`https://www.instagram.com/`,'_blank');
    }
    if(type==='facebook-open'){
      const query=encodeURIComponent(userInput)
      window.open(`https://www.facebook.com/`,'_blank');
    }
    if(type==='weather-show'){
      const query=encodeURIComponent(userInput)
      window.open(`https://www.google.com/search?q=weather`,'_blank');
    }

    if(type==='youtube-search' || type ==='youtube-play'){
      const query=encodeURIComponent(userInput)
      window.open(`https://www.youtube.com/results?search_query${query}`,'_blank');
    }
  }

    useEffect(()=>{
      const SpeechRecognition=window.SpeechRecognition || window.webkitSpeechRecognition


      const recognition=new SpeechRecognition()
      recognition.continuous=true
      recognition.lang='en-US'
      recognition.interimResults=false
      recognitionRef.current=recognition
      let monuted=true
      const startTimeout=setTimeout(()=>{
        if(isMounted && !isSpeakingRef.current && !isRecognizingRef.current){

          try {
            recognition.start()
            console.log("Recognition requested")
          } catch (error) {
            if(error.name !== "InvalidStateError"){
              console.error(error)
            }
          }
        }
      },1000)
     // const isRecognizingRef={current:false}
    /* const safeRecognition=()=>{
        if(!isSpeakingRef && !isRecognizingRef){
          try {
            recognition.start()
            console.log("Recognition requested to start")
          } catch (error) {
            if(error.name !== "InvalidStateError"){
              console.error("Start error: ",error)
            }
          }
        }
      }*/
      recognition.onstart=()=>{
        console.log("Recognizing started")
        isRecognizingRef.current=true
        setListening(true)
      };

      recognition.onend=()=>{
        console.log("Recognizing started")
        isRecognizingRef.current=false
        setListening(false)
        if(isMounted && !isSpeakingRef.current){
        setTimeout(()=>{
          if(isMounted){
            try {
              recognition.start()
            } catch (e) {
              if(e.name !== "InvalidStateError"){
                console.error(e)
              }
            }
          }
        },1000)
        }
      };

      recognition.onerror=(event)=>{
        console.log("Recognition error ", event.error)
        isRecognizingRef.current=false
        setListening(false)
        if(event.error!=="aborted"&&  isMounted &&!isSpeakingRef.current){
          setTimeout(()=>{
          if(isMounted){
            try {
              recognition.start()
              console.log("Recognition restarted")
            } catch (e) {
              if(e.name!=="InvalidStateError")console.error(e)
            }
          }
          },1000)

        }
      }

      recognition.onresult=async(e)=>{
        //console.log(e)
        const transcript=e.results[e.results.length-1][0].transcript.trim()
        console.log(transcript)

        if(transcript.toLowerCase().includes(userData.assistantName.toLowerCase())){
          setAiText("")
          setUserText(transcript)
          recognition.stop()
          isRecognizingRef.current=false
          setListening(false)

          const data=await getGeminiResponse(transcript)
          //speak(data.response)
          handleCommand(data)
          setAiText(data.response)
          setUserData("")
        }
      }

     /* const fallback=setInterval(()=>{
        if(!isSpeakingRef.current && !isRecognizingRef.current){
          safeRecognition()
        }
      },10000)
      safeRecognition()*/

        const greeting=new SpeechSynthesisUtterance(`Hello ${userData.name}, what can I help you with ?`)
        greeting.lang='hi-IN'
        window.speechSynthesis.speak(greeting)
      
      return()=>{
        isMounted=false
        clearTimeout(startTimeout)
        recognition.stop()
        setListening(false)
        isRecognizingRef.current=false
        //clearInterval(fallback)
      }

      //recognition.start()
    },[])

  return (
    <div className='w-full h-[100vh] bg-gradient-to-t from-[black] to-[#02023d] flex justify-center items-center flex-col gap-[15px] '>

      <CgMenuRight className='lg-hidden text-white absolute top-[20px] right-[20px] w-[25px] h-[25px] ' onClick={()=>setHam(true)}/>

      <div className={`absolute lg-hidden top-0 w-full h-full bg-[#00000053] backdrop-blur-lg p-[20px] flex flex-col gap-[20px] items-start ${ham?"translate-x-0":"translate-x-full"} transistion-transform`}>

      <RxCross1 className='text-white absolute top-[20px] right-[20px] w-[25px] h-[25px]' onClick={()=>setHam(false)}/>
      <button className='min-w-[150px] h-[60px] text-black font-semibold bg-white rounded-full cursor-pointer text-[19px]' onClick={handleLogout}>
      Log Out
    </button>

    <button className='min-w-[150px] h-[60px] text-black font-semibold  bg-white rounded-full cursor-pointer text-[19px] px-[20px] py-[10px] ' onClick={()=>navigate("/customize")}>Customize your Assistant</button>
      </div>
    <button className='min-w-[150px] h-[60px] mt-[30px] text-black font-semibold absolute hidden lg:block top-[20px] right-[20px] bg-white rounded-full cursor-pointer text-[19px]' onClick={handleLogout}>
      Log Out
    </button>



    <div className='w-full h-[2px] bg-gray-400'>

    </div>

    <h1 className='text-white font-semibold text-[19px]'>History</h1>

    <div className='w-full h-[400px] gap-[20px] overflow-y-auto flex flex-col gap-[20px]'>
      {userData.history?.map((his)=>{
        <span className='text-gray-200 text-[18px] truncate'>{his}</span>
      })}
    </div>
    <div className='w-[300px] h-[400px] flex justify-center items-center overflow-hidden'>
      <img src={userData?.assistantImage} alt="" className='h-full object-cover' />

      </div>
      <h1 className='text-white text-[18px] font-bold'>I'm {userData?.assistantName}</h1>


      {!aiText && <img src={userImg} alt="" className='w-[200px] ' />}

      {aiText && <img src={aiImg} alt="" className='w-[200px] ' />}

      <h1 className='text-white text-[19px] text-wrap font-semibold'>{userText?userText:aiText?aiText:null}</h1>
     
    </div>
  )
}

export default Home
