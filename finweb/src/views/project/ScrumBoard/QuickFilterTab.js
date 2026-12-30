import React, { useEffect } from 'react'
import { Tabs } from 'components/ui'
import { useSelector, useDispatch } from 'react-redux'
import { setSelectedTab, fetchTicketPriorities } from './store/stateSlice'

const { TabNav, TabList } = Tabs

const QuickFilterTab = () => {
    const dispatch = useDispatch()

    const { selectedTab, ticketPriorities, ticketPrioritiesLoading } =
        useSelector((state) => state.scrumBoard.state)

    useEffect(() => {
        if (!ticketPriorities || ticketPriorities.length === 0) {
            dispatch(fetchTicketPriorities())
        }
    }, [dispatch, ticketPriorities])

    const handleTabChange = (val) => {
        dispatch(setSelectedTab(val))
    }

    return (
        <Tabs value={selectedTab} variant="pill" onChange={handleTabChange}>
            <TabList>
                <TabNav value="All">All</TabNav>

                {ticketPrioritiesLoading && (
                    <span className="px-3 text-xs">Loading…</span>
                )}

                {ticketPriorities.map((priority) => (
                    <TabNav key={priority.priority} value={priority.priority}>
                        {priority.priority}
                    </TabNav>
                ))}
            </TabList>
        </Tabs>
    )
}

export default QuickFilterTab
