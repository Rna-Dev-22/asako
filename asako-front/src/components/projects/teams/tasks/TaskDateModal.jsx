import React, { useState } from "react";
import OptionModal from "./OptionModal";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import taskService from "services/taskService";
import { useParams } from "react-router-dom";
import { Form } from "react-bootstrap";
import utilService from "services/utilService";
import moment from "moment";


const TaskDateModal = ({ card, close, update, cardIndex, onSave}) => {
    const { projectId } = useParams();

    const [formData, setFormData] = useState({
        startDate: card.start_date && moment(card.start_date, 'YYYY-MM-DD HH:mm:ss').isValid() 
        ? new Date(card.start_date) 
        : null,
        dueDate: card.due_datetime && moment(card.due_datetime, 'YYYY-MM-DD HH:mm:ss').isValid() 
            ? new Date(card.due_datetime) 
            : null,
        dueTime: card.due_datetime && moment(card.due_datetime, 'YYYY-MM-DD HH:mm:ss').isValid() 
            ? moment(card.due_datetime).format('HH:mm') 
            : "",
    });


    const [errors, setErrors] = useState({});

    const [option, setOption] = useState({
        hasStartDate: false,
        hasDueDate: true
    });

    const showError = (field) => {
        if (errors[field] && errors[field].length > 0) {
          return errors[field][0]; 
        }
        return null;
    };

    const handleChangeOption = (event) => {
        const {name, checked} = event.target;
        setOption({
            ...option,
            [name]: checked
        });
        if (!checked) {
            if (name === 'hasStartDate') {
                setFormData({
                    ...formData,
                    startDate: ""
                });
            } else {
                setFormData({
                    ...formData,
                    dueDate: "",
                    dueTime: ""
                });
            }
        } else {
            if (name === 'hasStartDate') {
                setFormData({
                    ...formData,
                    startDate: card.start_date && moment(card.start_date, 'YYYY-MM-DD HH:mm:ss').isValid() 
                    ? new Date(card.start_date) 
                    : null,
                });
            } else {
                setFormData({
                    ...formData,
                    dueDate: card.due_datetime && moment(card.due_datetime, 'YYYY-MM-DD HH:mm:ss').isValid() 
                        ? new Date(card.due_datetime) 
                        : null,
                    dueTime: card.due_datetime && moment(card.due_datetime, 'YYYY-MM-DD HH:mm:ss').isValid() 
                        ? moment(card.due_datetime).format('HH:mm') 
                        : "",
                });
            }
        }
    }

    const [onUpdate, setOnUpdate] = useState("dueDate");

    const handleChangeDatePicker = (date) => {
        setFormData({
            ...formData,
            [onUpdate]: date 
        });
    }

    const handleChange = (event) => {
        const { name, value} = event.target;
        setFormData({
            ...formData,
            [name]: value
        });
    }

    const handleSubmit = (event) => {
        event.preventDefault();
        const data = {
            start_date: utilService.parseDateFromDatePicker(formData.startDate),
            due_date: utilService.parseDateFromDatePicker(formData.dueDate),
            due_time: formData.dueTime
        };
        const formattedData = {
            start_date: moment(data.start_date, 'DD/MM/YYYY').local('fr').format('YYYY-MM-DD'),
            due_date: moment(data.due_date, 'DD/MM/YYYY').local('fr').format('YYYY-MM-DD'),
            due_time: data.due_time
        };

        taskService.updateCardPeriode(data, projectId, card.task_column_id, card.id)
        .then(() => {
            const updatedCard= {
                start_date: formattedData.start_date,
                due_datetime: formattedData.due_date + ' ' + formattedData.due_time + ':00.000000',
            };
            onSave(updatedCard);
            close();
        })
        .catch(error => setErrors(error.response.data.errors));
    }

    return (
        <OptionModal close={close} title={"Dates"}>
            <div className="date-container">
                <Form onSubmit={handleSubmit}>
                    <DatePicker
                        selected={formData.dueDate}
                        onChange={handleChangeDatePicker}
                        startDate={formData.startDate}
                        endDate={formData.endDate}
                        selectsRange
                        dateFormat={'dd/MM/yyyy'}
                        inline
                    />
                    <div className="date-group">
                        <label htmlFor="start-date">Date de début</label>
                        <div className="group-input">
                            <div className="checkbox-container">
                                <input checked={option.hasStartDate} type="checkbox" name="hasStartDate" id="" onChange={handleChangeOption}/>
                            </div>
                            <input 
                            disabled={!option.hasStartDate} 
                            value={utilService.parseDateFromDatePicker(formData.startDate)} 
                            onChange={handleChange}
                            type="text" 
                            name="startDate" 
                            id="start-date" 
                            placeholder="JJ/MM/YYYY" 
                            onFocus={()=>setOnUpdate("startDate")}
                            className={!!showError("start_date") ? 'form-has-error' : undefined}
                            />
                            <div className={!!showError("start_date") ? 'form-error' : undefined}>
                                {showError("start_date")}
                            </div>

                        </div>
                    </div>
                    <div className="date-group">
                        <label htmlFor="end-date">Date de fin</label>
                        <div className="group-input">
                            <div className="checkbox-container">
                                <input 
                                checked={option.hasDueDate} 
                                type="checkbox" 
                                name="hasDueDate" 
                                id="" 
                                onChange={handleChangeOption}
                                />
                            </div>
                            <input 
                            disabled={!option.hasDueDate} 
                            value={utilService.parseDateFromDatePicker(formData.dueDate)} 
                            onChange={handleChange}
                            type="text" 
                            name="dueDate" 
                            id="end-date" 
                            placeholder="JJ/MM/YYYY" 
                            onFocus={()=>setOnUpdate("dueDate")} 
                            autoFocus
                            className={!!showError("due_date") ? 'form-has-error' : undefined}
                            />
                            <div className={!!showError("due_date") ? 'form-error' : undefined}>
                                {showError("due_date")}
                            </div>
                            <input 
                            disabled={!option.hasDueDate} 
                            type="time" 
                            name="dueTime" 
                            id="end-time" 
                            value={formData.dueTime}
                            onChange={handleChange}
                            className={!!showError("due_time") ? 'form-has-error' : undefined}
                            />
                            <div className={!!showError("due_time") ? 'form-error' : undefined}>
                                {showError("due_time")}
                            </div>
                        </div>
                    </div>

                    <button type="button" onClick={close} className="asako-btn asako-btn-secondary">Annuler</button>
                    <button type="submit" className="asako-btn asako-btn-primary">Enregistrer</button>
                   
                </Form>
            </div>

        </OptionModal>
    )
}

export default TaskDateModal;