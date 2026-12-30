import React from 'react'
import { Input, Button, FormItem, FormContainer } from 'components/ui'
import { Formik, Field, Form } from 'formik'
import { useSelector, useDispatch } from 'react-redux'
import { updateColumns, updateCards } from './store/dataSlice'
import { closeDialog } from './store/stateSlice'
import cloneDeep from 'lodash/cloneDeep'
import requiredFieldValidation from 'utils/requiredFieldValidation'
import axios from 'axios'
import toast from 'react-hot-toast'
import { jwtDecode } from 'jwt-decode'
// import { FormattedMessage } from 'react-intl'

const AddNewTicketContent = () => {
    const dispatch = useDispatch()

    const columns = useSelector((state) => state.scrumBoard.data.columns)
    const cards = useSelector((state) => state.scrumBoard.data.cards)
    const board = useSelector((state) => state.scrumBoard.state.board)

    const token = useSelector((state) => state.auth.session.token)

    const onFormSubmit = async (title) => {
        try {
            const url = process.env.REACT_APP_API_URL
            const decoded = jwtDecode(token)

            const OrganisationAuthorizeKey = decoded?.CoreOrganisationID
            const createdByID = parseInt(decoded?.nameid)

            const payload = {
                id: 0,
                subjectID: 1,
                statusID: parseInt(board.replace('status-', '')),
                priorityID: 2,
                assignForTeamID: 1,
                title,
                description: '',
                category: '',
                createdByID,
            }

            const res = await axios.post(`${url}/service/hr/Ticket`, payload, {
                headers: {
                    OrganisationAuthorizeKey,
                    Authorization: `Bearer ${token}`,
                },
            })

            const savedTicket = res.data

            const newCard = {
                id: `ticket-${savedTicket.id}`,
                ticketId: savedTicket.id,
                name: savedTicket.title,
                description: savedTicket.description,
                subject: savedTicket.subject,
                category: savedTicket.category,
                priority: savedTicket.priority,
                createdAt: savedTicket.createdAt,
                members: [],
                numberOfMessages: 0,
                numberOfAttachments: 0,
            }

            const newColumns = cloneDeep(columns)
            newColumns[board].cardIds.push(newCard.id)

            const newCards = {
                ...cards,
                [newCard.id]: newCard,
            }

            dispatch(updateCards(newCards))
            dispatch(updateColumns(newColumns))

            dispatch(closeDialog())
            toast.success('Ticket u krijua me sukses!')
        } catch (error) {
            console.error('Gabim në krijimin e tiketës:', error)
            toast.error('Nuk u shtua tiketa!')
        }
    }

    return (
        <div>
            <h5>
                {/* <FormattedMessage id="newTicket" /> */}
                New Ticket
            </h5>
            <div className="mt-8">
                <Formik
                    initialValues={{ title: '' }}
                    onSubmit={({ title }) => onFormSubmit(title)}
                >
                    {({ errors, touched }) => (
                        <Form>
                            <FormContainer layout="inline">
                                <FormItem
                                    label="Ticket title"
                                    invalid={errors.title && touched.title}
                                    errorMessage={errors.title}
                                >
                                    <Field
                                        type="text"
                                        name="title"
                                        placeholder="Please enter ticket title"
                                        component={Input}
                                        validate={(value) =>
                                            requiredFieldValidation(
                                                value,
                                                'Ticket title is required!'
                                            )
                                        }
                                    />
                                </FormItem>
                                <FormItem>
                                    <Button variant="solid" type="submit">
                                        {/* <FormattedMessage id="shto" /> */}
                                        Shto
                                    </Button>
                                </FormItem>
                            </FormContainer>
                        </Form>
                    )}
                </Formik>
            </div>
        </div>
    )
}

export default AddNewTicketContent
