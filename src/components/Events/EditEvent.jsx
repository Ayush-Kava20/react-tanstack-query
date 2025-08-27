import { Link, useNavigate, useParams } from 'react-router-dom';

import Modal from '../UI/Modal.jsx';
import EventForm from './EventForm.jsx';
import { useMutation, useQuery } from '@tanstack/react-query';
import { fetchEvent, queryClient, updateEvent } from '../../utils/http.js';
import LoadingIndicator from '../UI/LoadingIndicator.jsx';

export default function EditEvent() {
  const navigate = useNavigate();
  const params = useParams();
  const id = params.id;

  const { data, isPending, isError, error } = useQuery({
    queryKey: ['event-detail', id],
    queryFn: fetchEvent,
  });

  const { mutate } = useMutation({
    mutationFn: updateEvent,
    onMutate: async (data) => {
      const newEvent = data.event;

      await queryClient.cancelQueries({queryKey: ['event-detail', id]});
      const previousEvent = queryClient.getQueriesData(['event-detail', id], newEvent);

      queryClient.setQueriesData(['event-detail', id], newEvent);

      return { previousEvent }
    },
    onError: (error, data, context) =>{
      queryClient.setQueriesData(['event-detail', id], context.previousEvent)
    },
    onSettled: ()=>{
        queryClient.invalidateQueries(['event-detail', id])
    }
  })

  function handleSubmit(formData) {
    mutate({id: id, event: formData})
    navigate('../')
  }

  function handleClose() {
    navigate('../');
  }

  return (
    <Modal onClose={handleClose}>
      {isPending && <LoadingIndicator/>}
      {data && (
        <EventForm inputData={data} onSubmit={handleSubmit}>
          <Link to="../" className="button-text">
            Cancel
          </Link>
          <button type="submit" className="button">
            Update
          </button>
        </EventForm>
      )}
    </Modal>
  );
}
