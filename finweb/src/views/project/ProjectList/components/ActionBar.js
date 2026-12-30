import React, { useRef } from 'react'
import { Button, Input, Tooltip } from 'components/ui'
import {
    HiOutlinePlusCircle,
    HiOutlineSearch,
    HiOutlineViewGrid,
    HiOutlineViewList,
    HiOutlineSortAscending,
    HiOutlineSortDescending,
} from 'react-icons/hi'
import {
    toggleView,
    toggleSort,
    setSearch,
    toggleNewProjectDialog,
} from '../store/stateSlice'
import { useDispatch, useSelector } from 'react-redux'
import debounce from 'lodash/debounce'
import { useNavigate } from 'react-router-dom'
import { AdaptableCard } from 'components/shared'
// import { FormattedMessage } from 'react-intl'
import { Breadcrumb } from 'antd'
import { Link } from 'react-router-dom'
import { GrAddCircle } from 'react-icons/gr'

const ActionBar = () => {
    const dispatch = useDispatch()

    const navigate = useNavigate()

    const goToProject = () => {
        navigate('/add-project')
    }

    const inputRef = useRef()

    const view = useSelector((state) => state.projectList.state.view)

    const { sort } = useSelector((state) => state.projectList.state.query)

    const onViewToggle = () => {
        dispatch(toggleView(view === 'grid' ? 'list' : 'grid'))
    }

    const onToggleSort = () => {
        dispatch(toggleSort(sort === 'asc' ? 'desc' : 'asc'))
    }

    const onAddNewProject = () => {
        dispatch(toggleNewProjectDialog(true))
    }

    const debounceFn = debounce(handleDebounceFn, 500)

    function handleDebounceFn(val) {
        dispatch(setSearch(val))
    }

    const handleInputChange = (e) => {
        debounceFn(e.target.value)
    }

    return (
        <div className="lg:flex items-center justify-between  bg-white">
            <header className="border-b pb-3 mr-5 flex flex-wrap gap-2 justify-between items-center">
                {/* <div>
                    <Breadcrumb
                        className="text-sm text-gray-600 mb-2"
                        items={[
                            {
                                title: (
                                    <Link to="/home">
                                        <FormattedMessage id="faqja-kryesore" />
                                    </Link>
                                ),
                            },
                            {
                                title: <FormattedMessage id="Projektet" />,
                            },
                        ]}
                    />

                    <h3 className="font-bold m-0">
                        <FormattedMessage id="Projektet" />
                    </h3>

                    <span className="font-thin text-gray-600">
                        <FormattedMessage id="manageproject" />
                    </span>
                </div> */}
            </header>
            <h3 className="mb-4 lg:mb-0"></h3>
            <div className="flex flex-col md:flex-row md:items-center gap-1">
                <Input
                    ref={inputRef}
                    size="sm"
                    placeholder="Search"
                    prefix={<HiOutlineSearch className="text-lg" />}
                    onChange={handleInputChange}
                />
                <Tooltip title={view === 'grid' ? 'List view' : 'Grid view'}>
                    <Button
                        className="hidden md:flex"
                        onClick={() => onViewToggle()}
                        variant="plain"
                        size="sm"
                        icon={
                            view === 'grid' ? (
                                <HiOutlineViewList />
                            ) : (
                                <HiOutlineViewGrid />
                            )
                        }
                    />
                </Tooltip>
                <Tooltip title={`Sort: ${sort === 'asc' ? 'A-Z' : 'Z-A'}`}>
                    <Button
                        className="hidden md:flex"
                        variant="plain"
                        size="sm"
                        icon={
                            sort === 'asc' ? (
                                <HiOutlineSortAscending />
                            ) : (
                                <HiOutlineSortDescending />
                            )
                        }
                        onClick={onToggleSort}
                    />
                </Tooltip>
                <Button
                    size="sm"
                    color="gray-800"
                    variant="solid"
                    // icon={<GrAddCircle size={18} />}
                    onClick={goToProject}
                >
                    {/* <FormattedMessage
                        id="New project"
                        defaultMessage="New project"
                    /> */}
                    New Project
                </Button>
                {/* <Button
          size="sm"
          variant="twoTone"
          icon={<HiOutlinePlusCircle />}
          onClick={goToProject}
        >
          New Project
        </Button> */}
            </div>
        </div>
    )
}

export default ActionBar
