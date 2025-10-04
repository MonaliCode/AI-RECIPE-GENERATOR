import React, { useEffect, useState } from 'react'
import {useDispatch, useSelector} from "react-redux"
import toast from 'react-hot-toast'
import {GoogleGenAI} from '@google/genai'
import { addRecipe } from '../Utils/CacheSlice'

const ai = new GoogleGenAI({apiKey : import.meta.env.VITE_API_KEY})


const Form = ({selectedItem, setSelectedItem, aiRes, setAiRes,showBtn, setShowBtn}) => {

  const data = useSelector(store => store.recipe)
  const data2 = useSelector(store => store.cache)
  const[temp, setTemp] = useState(-1)
  const[text, setText] = useState("")
  const dispatch = useDispatch()
  const[suggestions, setSuggestions] =useState([])

  useEffect(() =>{
      let temp = text.trim().toLowerCase()
      if(temp.length ==0) {
        setSuggestions([])
        return}
      let ans = data2.filter((item) =>{
        return item.query.includes(temp)
      })
      setSuggestions(ans)
  }, [text])
 

 // console.log(text)
  //const[useGemini, setUseGemini] = useState(true)

 // console.log(data)
  return (
    <div className="w-[50vw] border border-[#FF4C4C] rounded-2xl shadow-md p-6 min-h-[40vh] bg-white">
      {/* Heading */}
      <h2 className="text-xl font-semibold text-[#FF4C4C] mb-4">ADD RECIPE</h2>
      
      <div className="flex flex-col gap-4">
        
        {/* Input */}
        <input
          type="text"
          value={text}
          onChange={(e) => {
            setText(e.target.value)
          }}
          placeholder="Recipe Name"
          className="rounded-lg px-3 py-2 border border-[#FF4C4C] bg-white text-gray-700 
                     focus:outline-none focus:ring-2 focus:ring-red-300"
        />
          {suggestions.length > 0 && <div className='border border-gray-100'>

              {suggestions.map((item) => {
                return (
                  <p onClick={() =>{
                    setText(item.query)
                  }}
                  className='hover:bg-gray-300 shadow-sm cursor-pointer '>{item.query}</p>
                )
              })}
          </div>}

        {/* OR Divider */}
        <div className="flex items-center gap-2">
          <div className="flex-1 h-px bg-[#FF4C4C]"></div>
          <span className="text-gray-400 text-sm font-medium">OR</span>
          <div className="flex-1 h-px bg-[#FF4C4C]"></div>
        </div>

        {/* Dropdown */}
        <select 
          value={""} 
          onChange={(e) => {
         // console.log(e.target.value)
        // setSelectedItem(e.target.value)
        setTemp(e.target.value)
        }}
          className="rounded-lg px-3 py-2 border border-[#FF4C4C] bg-white text-gray-700 
                     focus:outline-none focus:ring-2 focus:ring-red-300"
        >
          <option selected disabled value="">Select Recipe</option>
          {
            data.map((item) => {
              return (
                <option value={item.id} key={item.id}>{item.name}</option>  
              )
            })
          }
        </select>

        {/* Button */}
        {showBtn && <button 
        onClick={() =>{
          if(text.length > 0)
          {
              async function getGeminiSeData()
              {
                  setShowBtn(false)
                  const res = await  ai.models.generateContent({
                    model : "gemini-2.5-flash",
                    contents : prompt + text
                  })
                  dispatch(addRecipe({query : text, aiResult : JSON.parse(res.text.slice(8, res.text.length - 4))}))
                  setShowBtn(true)
                  //console.log(res)
                  //console.log(res.text.slice(8, res.text.length - 4))
                  //console.log(JSON.parse(res.text.slice(8, res.text.length - 4)))
                  setAiRes(JSON.parse(res.text.slice(8, res.text.length - 4)))
                  setText("")
              }
              const foundItem = data2.find((item) => { 
                return item.query == text.toLowerCase()
              })
              console.log(foundItem)
              
              if(!foundItem) 
              {
                getGeminiSeData()
                return
              }
              else
              {
                setAiRes(foundItem?.aiResult)
                setText("")
              }
          }
          else if(temp != -1)
          {
            setSelectedItem(temp)
          }
          else
          {
            toast.error("Please select a valid dish")
          }

        }}
        className="bg-orange-500 text-white rounded-xl h-[40px] font-medium hover:bg-[#FF4C4C] transition">
          Generate Recipe
        </button>}
      </div>
    </div>
  )
}

export default Form


let prompt = `You are a recipe generator.  
I will provide the name of a dish, and you must return a JSON object with the following structure:  

{
  id: <unique integer>,
  name: "<dish name>",
  ingredients: [<list of ingredients with measurements>],
  process: [<step-by-step cooking instructions as an array of strings with each string being numbered>]
}

Rules:
- Return only JSON. No extra text, no code blocks, no explanations.  
- Ensure the JSON is valid and can be parsed directly with JSON.parse().  


Dish name: `