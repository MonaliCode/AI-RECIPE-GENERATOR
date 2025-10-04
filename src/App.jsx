import React, { useState } from 'react'
import Form from './Components/Form'
import Output from './Components/Output'
import {Toaster} from 'react-hot-toast'

const App = () => {
    const[selectedItem, setSelectedItem] =useState("")
    const[aiRes, setAiRes] = useState({})
     const[showBtn, setShowBtn] = useState(true)
    console.log(aiRes)

  return (
    <div className='min-h-[100vh] bg-[#FFFCE0] p-6 flex flex-col items-center'> 
        <h1 className='text-4xl font-extrabold text-[#FFB22C] mb-6 text-center uppercase font-heading'> 🍳 Recipe App</h1>
        <div className='flex gap-6 justify-center items-start flex-wrap w-full'>
        <Toaster />
        <Form showBtn={showBtn} setShowBtn={setShowBtn} aiRes={aiRes} setAiRes={setAiRes} selectedItem ={selectedItem} setSelectedItem = {setSelectedItem}/>
        <Output showBtn={showBtn} setShowBtn={setShowBtn} aiRes={aiRes} selectedItem={selectedItem} />

        </div>
    </div>
  )
}

export default App