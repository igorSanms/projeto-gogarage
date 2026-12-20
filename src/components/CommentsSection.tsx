import { type FormEvent, useMemo, useState } from 'react';
import {
  CheckCircle2,
  MessageCircle,
  Send,
  Store,
  ThumbsUp,
  User,
} from 'lucide-react';

interface CommentItem {
  id: number;
  author: string;
  question: string;
  createdAt: string;
  reply?: {
    text: string;
    repliedAt: string;
  };
  helpfulCount: number;
  isMine?: boolean;
}

interface CommentsSectionProps {
  listingId: number;
  sellerName: string;
  category: 'carros' | 'pecas';
  onNotify?: (title: string, desc: string) => void;
}

const CAR_QUICK_QUESTIONS = [
  'Aceita carro na troca?',
  'Tem laudo cautelar aprovado?',
  'Manual e chave reserva?',
  'Faz chamada de vídeo?',
];

const PART_QUICK_QUESTIONS = [
  'Tem pronta entrega?',
  'Acompanha nota fiscal?',
  'Envia por transportadora?',
  'Serve em modelo original?',
];

function buildInitialComments(
  listingId: number,
  category: 'carros' | 'pecas'
): CommentItem[] {
  if (category === 'carros') {
    return [
      {
        id: listingId * 100 + 1,
        author: 'Ricardo Almeida',
        question:
          'As revisões foram registradas em oficina especializada? Está com pneus em bom estado?',
        createdAt: 'Há 2 dias',
        reply: {
          text: 'Sim! Todas as revisões documentadas em pasta e pneus com cerca de 80% de borracha restante.',
          repliedAt: 'Há 1 dia',
        },
        helpfulCount: 3,
      },
      {
        id: listingId * 100 + 2,
        author: 'Camila Freitas',
        question:
          'Aceita visita para avaliação presencial e passagem de scanner no fim de semana?',
        createdAt: 'Há 5 horas',
        helpfulCount: 1,
      },
    ];
  }

  return [
    {
      id: listingId * 100 + 1,
      author: 'Thiago Mendes',
      question:
        'A peça vai completa com todos os suportes/parafusos de fixação ou usa os originais do carro?',
      createdAt: 'Há 3 dias',
      reply: {
        text: 'Vai completa exatamente como nas fotos, pronta para instalação plug & play nos pontos originais.',
        repliedAt: 'Há 2 dias',
      },
      helpfulCount: 4,
    },
    {
      id: listingId * 100 + 2,
      author: 'Lucas Vieira',
      question: 'Consegue postar em até quantos dias úteis após confirmação?',
      createdAt: 'Ontem',
      helpfulCount: 1,
    },
  ];
}

export function CommentsSection({
  listingId,
  sellerName,
  category,
  onNotify,
}: CommentsSectionProps) {
  const initialData = useMemo(
    () => buildInitialComments(listingId, category),
    [category, listingId]
  );

  const [comments, setComments] = useState<CommentItem[]>(initialData);
  const [likedIds, setLikedIds] = useState<number[]>([]);
  const [questionText, setQuestionText] = useState('');

  const quickQuestions =
    category === 'carros' ? CAR_QUICK_QUESTIONS : PART_QUICK_QUESTIONS;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = questionText.trim();
    if (cleaned.length < 5) {
      onNotify?.(
        'Escreva um pouco mais',
        'Envie uma pergunta com pelo menos 5 caracteres.'
      );
      return;
    }

    const newItem: CommentItem = {
      id: Date.now(),
      author: 'Você',
      question: cleaned,
      createdAt: 'Agora mesmo',
      helpfulCount: 0,
      isMine: true,
    };

    setComments((prev) => [newItem, ...prev]);
    setQuestionText('');
    onNotify?.(
      'Pergunta enviada!',
      `Sua dúvida foi publicada para ${sellerName}.`
    );
  }

  function toggleHelpful(commentId: number) {
    setLikedIds((prev) =>
      prev.includes(commentId)
        ? prev.filter((id) => id !== commentId)
        : [...prev, commentId]
    );
  }

  return (
    <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 clean-shadow space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display font-bold text-lg text-brand-ink flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-brand-orange" />
            <span>Perguntas ao vendedor</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {comments.length}{' '}
            {comments.length === 1
              ? 'pergunta registrada'
              : 'perguntas registradas'}{' '}
            neste anúncio.
          </p>
        </div>
      </div>

      {/* Formulário */}
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {quickQuestions.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setQuestionText(preset)}
              className="px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200 hover:border-brand-orange hover:bg-brand-orangeLight text-xs font-semibold text-slate-700 hover:text-brand-orange transition"
            >
              {preset}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={questionText}
            onChange={(e) => setQuestionText(e.target.value)}
            placeholder={
              category === 'carros'
                ? 'Pergunte sobre histórico, troca, documentação...'
                : 'Pergunte sobre compatibilidade, estado, nota fiscal...'
            }
            className="flex-1 h-11 px-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange transition"
          />
          <button
            type="submit"
            className="h-11 px-5 rounded-xl bg-brand-ink hover:bg-slate-800 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition shrink-0"
          >
            <Send className="w-4 h-4" />
            <span>Enviar pergunta</span>
          </button>
        </div>
      </form>

      {/* Lista de perguntas */}
      <div className="space-y-4">
        {comments.map((comment) => {
          const isLiked = likedIds.includes(comment.id);
          const count = comment.helpfulCount + (isLiked ? 1 : 0);

          return (
            <article
              key={comment.id}
              className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center shrink-0">
                    <User className="w-4 h-4 text-slate-500" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs sm:text-sm font-bold text-brand-ink">
                        {comment.author}
                      </span>
                      {comment.isMine && (
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-brand-orangeLight text-brand-orange">
                          Enviada agora
                        </span>
                      )}
                      <span className="text-[11px] text-slate-400">
                        {comment.createdAt}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700 mt-1 leading-relaxed">
                      {comment.question}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleHelpful(comment.id)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1 shrink-0 transition ${
                    isLiked
                      ? 'bg-brand-orangeLight border-orange-200 text-brand-orange'
                      : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
                  }`}
                >
                  <ThumbsUp className="w-3 h-3" />
                  <span>{count}</span>
                </button>
              </div>

              {comment.reply && (
                <div className="ml-6 sm:ml-10 rounded-xl bg-white border border-slate-200/80 p-3.5 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 font-bold text-brand-ink">
                      <Store className="w-3.5 h-3.5 text-brand-orange" />
                      {sellerName}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3 h-3" />
                      Vendedor
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {comment.reply.repliedAt}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {comment.reply.text}
                  </p>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}