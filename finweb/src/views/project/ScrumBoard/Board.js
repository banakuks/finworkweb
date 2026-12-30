import React, { useEffect, lazy, Suspense } from 'react'
import { Dialog } from 'components/ui'
import { Droppable, DragDropContext } from 'react-beautiful-dnd'
import { getBoards, getMembers } from './store/dataSlice'
import { useSelector, useDispatch } from 'react-redux'
import { updateColumns, updateOrdered } from './store/dataSlice'
import { closeDialog } from './store/stateSlice'
import { reorder, reorderQuoteMap } from './utils'
import BoardColumn from './BoardColumn'
import toast from 'react-hot-toast'
import { jwtDecode } from 'jwt-decode'

const TicketContent = lazy(() => import('./TicketContent'))
const AddNewTicketContent = lazy(() => import('./AddNewTicketContent'))
const AddNewColumnContent = lazy(() => import('./AddNewColumnContent'))
const AddNewMemberContent = lazy(() => import('./AddNewMemberContent'))

const Board = (props) => {
    const {
        containerHeight,
        useClone,
        isCombineEnabled,
        withScrollableColumns,
    } = props

    const dispatch = useDispatch()

    const columns = useSelector((state) => state.scrumBoard.data.columns)
    const ordered = useSelector((state) => state.scrumBoard.data.ordered)
    const cards = useSelector((state) => state.scrumBoard.data.cards)
    const dialogOpen = useSelector((state) => state.scrumBoard.state.dialogOpen)
    const dialogView = useSelector((state) => state.scrumBoard.state.dialogView)
    const url = process.env.REACT_APP_API_URL
    const token = useSelector((state) => state.auth.session.token)
    const decodedToken = jwtDecode(token)
    const OrganisationAuthorizeKey = decodedToken?.CoreOrganisationID
    const selectedTab = useSelector(
        (state) => state.scrumBoard.state.selectedTab
    )

    const onDialogClose = () => {
        dispatch(closeDialog())
    }

    useEffect(() => {
        dispatch(getBoards())
        dispatch(getMembers())
    }, [dispatch])

    const visibleColumnIds = ordered

    // const updateTicketState = async (ticketId, newState, newOrder) => {
    //   await fetch('/api/service/hr/Ticket/state', {
    //     method: 'PUT',
    //     headers: { 'Content-Type': 'application/json' },
    //     body: JSON.stringify({
    //       ticketId,
    //       state: newState,
    //       order: newOrder,
    //     }),
    //   });
    // };

    // const updateTicketState = async (ticketId, stateCode, stateId) => {
    //   try {
    //     const response = await fetch(`${url}/service/hr/Ticket/state`, {
    //       method: 'PUT',
    //       headers: {
    //         'Content-Type': 'application/json',
    //         OrganisationAuthorizeKey: OrganisationAuthorizeKey,
    //       },
    //       body: JSON.stringify({
    //         id: ticketId,
    //         state: stateCode,
    //         stateID: stateId,
    //       }),
    //     });

    //     if (!response.ok) {
    //       const text = await response.text();
    //       throw new Error(
    //         `Failed to update ticket. Status: ${response.status} — ${text}`,
    //       );
    //     }
    //   } catch (error) {
    //     toast.error(error.message);
    //     console.error('Error updating ticket:', error);
    //   }
    // };
    const updateTicketState = async (ticketId, targetColumn) => {
        try {
            const id = parseInt(ticketId.toString().replace(/\D/g, ''), 10)
            const statusID = parseInt(targetColumn.id.replace(/\D/g, ''), 10)

            const response = await fetch(`${url}/service/hr/Ticket`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    OrganisationAuthorizeKey,
                },
                body: JSON.stringify({
                    id,
                    statusID,
                    title: targetColumn.title,
                    description: '',
                    category: '',
                }),
            })

            if (!response.ok) {
                const text = await response.text()
                throw new Error(
                    `Failed to update ticket. Status: ${response.status} — ${text}`
                )
            }
        } catch (error) {
            toast.error(error.message)
        }
    }

    const onDragEnd = async (result) => {
        if (!result.destination) return

        const source = result.source
        const destination = result.destination

        if (result.type === 'COLUMN') {
            if (selectedTab !== 'All') return

            const newOrdered = reorder(ordered, source.index, destination.index)
            dispatch(updateOrdered(newOrdered))
            return
        }

        const ticketId = columns[source.droppableId].cardIds[source.index]
        const targetColumn = columns[destination.droppableId]

        const data = reorderQuoteMap({
            quoteMap: columns,
            source,
            destination,
        })

        dispatch(updateColumns(data.quoteMap))

        await updateTicketState(ticketId, targetColumn)
    }
    return (
        <div>
            <DragDropContext onDragEnd={onDragEnd}>
                <Droppable
                    droppableId="board"
                    type="COLUMN"
                    direction="horizontal"
                    ignoreContainerClipping={containerHeight}
                    isCombineEnabled={isCombineEnabled}
                >
                    {(provided) => (
                        <div
                            className="scrumboard flex flex-col flex-auto w-full h-full mb-2 bg-white"
                            ref={provided.innerRef}
                            {...provided.droppableProps}
                        >
                            <div className="scrumboard-body flex max-w-full overflow-x-auto h-full mt-4">
                                {visibleColumnIds.map((columnId, index) => {
                                    const column = columns[columnId]
                                    const columnCards =
                                        column.cardIds
                                            .map((cardId) => cards[cardId])
                                            .filter((card) => {
                                                if (selectedTab === 'All')
                                                    return true
                                                if (!card?.priority?.priority)
                                                    return false
                                                return (
                                                    card.priority.priority ===
                                                    selectedTab
                                                )
                                            }) || []

                                    return (
                                        <BoardColumn
                                            key={columnId}
                                            index={index}
                                            title={column.title}
                                            contents={columnCards}
                                            column={column}
                                            isScrollable={withScrollableColumns}
                                            isCombineEnabled={isCombineEnabled}
                                            useClone={useClone}
                                        />
                                    )
                                })}
                                {provided.placeholder}
                            </div>
                        </div>
                    )}
                </Droppable>
            </DragDropContext>

            <Dialog
                isOpen={dialogOpen}
                onClose={onDialogClose}
                onRequestClose={onDialogClose}
                width={dialogView !== 'TICKET' ? 520 : 800}
                closable={dialogView !== 'TICKET'}
            >
                <Suspense fallback={<></>}>
                    {dialogView === 'TICKET' && (
                        <TicketContent onTicketClose={onDialogClose} />
                    )}
                    {dialogView === 'NEW_TICKET' && <AddNewTicketContent />}
                    {dialogView === 'NEW_COLUMN' && <AddNewColumnContent />}
                    {dialogView === 'ADD_MEMBER' && <AddNewMemberContent />}
                </Suspense>
            </Dialog>
        </div>
    )
}

export default Board
