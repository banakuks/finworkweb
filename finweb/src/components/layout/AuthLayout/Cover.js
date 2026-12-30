import React, { cloneElement, useState, useEffect } from 'react'
import { APP_NAME } from 'constants/app.constant'
import { Cursor, Typewriter } from 'react-simple-typewriter'
import { IoRocketOutline } from 'react-icons/io5'

const Cover = ({ children, content, ...rest }) => {
    const [currentWord, setCurrentWord] = useState('Projects')
    const [wordIndex, setWordIndex] = useState(0)
    const words = ['Projects', 'Tickets', 'Employees', 'Teams', 'Workflow']

    const industryTags = {
        Projects: [
            'Project Management',
            'Task Planning',
            'Milestone Tracking',
            'Deadlines',
            'Project Timeline',
            'Resource Allocation',
            'Project Dashboard',
        ],
        Tickets: [
            'Issue Tracking',
            'Bug Reports',
            'Task Tickets',
            'Priority Levels',
            'Status Updates',
            'Ticket Assignment',
            'Support Requests',
        ],
        Employees: [
            'Employee Management',
            'Workforce Tracking',
            'Roles & Permissions',
            'Attendance',
            'Performance Monitoring',
            'User Profiles',
            'Access Control',
        ],
        Teams: [
            'Team Collaboration',
            'Department Structure',
            'Communication',
            'Task Sharing',
            'Team Roles',
            'Project Teams',
            'Internal Coordination',
        ],
        Workflow: [
            'Workflow Automation',
            'Process Management',
            'Task Pipelines',
            'Status Flow',
            'Approval Systems',
            'Task Progress',
            'Business Processes',
        ],
    }

    // Calculate duration for each word (type + pause + delete + buffer)
    const calculateWordDuration = (word) => {
        const typeTime = word.length * 60 // typeSpeed = 60ms per character
        const deleteTime = word.length * 35 // deleteSpeed = 35ms per character
        const pauseTime = 2200 // delaySpeed = 2200ms
        const buffer = 100 // Small buffer to account for rendering delays
        return typeTime + pauseTime + deleteTime + buffer
    }

    useEffect(() => {
        // Update currentWord based on wordIndex
        setCurrentWord(words[wordIndex])

        // Calculate duration for the current word
        const currentWordDuration = calculateWordDuration(words[wordIndex])

        // Set interval to increment wordIndex
        const interval = setInterval(() => {
            setWordIndex((prev) => (prev + 1) % words.length)
        }, currentWordDuration)

        // Clean up interval on wordIndex change or unmount
        return () => clearInterval(interval)
    }, [wordIndex, words])

    return (
        <div className="grid lg:grid-cols-3 h-full">
            <div className="col-span-2 bg-gradient-to-br from-gray-700 via-gray-800 to-black py-8 px-16 flex-col justify-between hidden lg:flex relative overflow-hidden">
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-gray-600 via-gray-700 to-gray-800 opacity-20 blur-3xl animate-[spin_25s_linear_infinite]" />
                    <div className="absolute inset-0 bg-gradient-to-t from-gray-700 via-gray-800 to-black opacity-30 blur-2xl animate-[spin_30s_reverse_linear_infinite]" />
                    <div className="absolute top-1/4 left-1/3 w-28 h-28 bg-gray-400/20 rounded-full blur-3xl animate-[pulse_6s_ease-in-out_infinite]" />
                    <div className="absolute bottom-1/4 right-1/4 w-36 h-36 bg-gray-300/15 rounded-full blur-2xl animate-[pulse_8s_ease-in-out_infinite_2s]" />
                    <div className="absolute top-2/3 left-1/5 w-20 h-20 bg-gray-500/10 rounded-full blur-2xl animate-[pulse_10s_ease-in-out_infinite_4s]" />
                </div>

                <div className="relative z-10">
                    <p
                        style={{
                            fontFamily: '"Century Gothic", "Arial", sans-serif',
                        }}
                        className="text-xl text-gray-400 opacity-90 max-w-[700px] font-light mb-4"
                    >
                        Experience the future of innovation with{' '}
                        <span className="text-gray-400">{APP_NAME}</span>
                    </p>
                </div>

                <div className="relative z-10 text-center">
                    <h1
                        className="text-7xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-200 via-gray-100 to-gray-300 mb-6 drop-shadow-[0_0_25px_rgba(255,255,255,0.15)]"
                        style={{
                            fontFamily: '"Century Gothic", "Arial", sans-serif',
                        }}
                    >
                        <Typewriter
                            words={words}
                            loop={0}
                            cursor
                            cursorStyle="❚"
                            cursorColor="#FFFFFF"
                            typeSpeed={60}
                            deleteSpeed={35}
                            delaySpeed={2200}
                            onLoopDone={() => {
                                console.log('Loop completed')
                            }}
                        />
                    </h1>
                    <p
                        className="text-sm text-gray-500 mt-2"
                        style={{
                            fontFamily: '"Century Gothic", "Arial", sans-serif',
                        }}
                    >
                        {industryTags[currentWord].join(', ')}
                    </p>
                </div>

                <div className="relative z-10">
                    <span className="text-gray-400 flex items-center text-sm">
                        Copyright &copy; {`${new Date().getFullYear()}`}{' '}
                        <span className="font-semibold flex items-center ml-1 text-gray-200">
                            {APP_NAME}.
                        </span>
                        <span className="ml-2 flex items-center gap-1">
                            <IoRocketOutline /> Powered by{' '}
                            <a
                                target="_blank"
                                className="text-white hover:text-gray-200"
                                href="https://banaku-ks.com"
                            >
                                banaku
                            </a>
                        </span>
                    </span>
                </div>
            </div>

            <div className="flex flex-col justify-center items-center bg-white dark:bg-gray-900">
                <div className="xl:min-w-[450px] px-8">
                    <div className="mb-8">{content}</div>
                    {children ? cloneElement(children, { ...rest }) : null}
                </div>
            </div>
        </div>
    )
}

export default Cover
