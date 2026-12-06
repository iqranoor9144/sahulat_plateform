import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageHeader, Loader, ErrorNote } from '../../components/common/UI';
import ReceiptView from '../../components/booking/ReceiptView';
import { receiptApi } from '../../services/bookingService';
import { errMsg } from '../../utils/format';

export default function Receipt() {
  const { id } = useParams();
  const [r, setR] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { receiptApi(id).then(setR).catch((e) => setErr(errMsg(e))); }, [id]);
  return (
    <>
      <PageHeader title="Receipt" action={r && <button className="btn-ghost" onClick={() => window.print()}>Print receipt</button>} />
      {err ? <div className="space-y-3"><ErrorNote msg={err} /><Link to="/bookings" className="btn-ghost">Back to bookings</Link></div> : r ? <ReceiptView r={r} /> : <Loader />}
    </>
  );
}
