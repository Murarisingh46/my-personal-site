const stages = document.querySelectorAll('[data-stage]');
const description = document.getElementById('stage-description');
const explanations = [
  'Personal information is masked before the request reaches the model.',
  'Each tool uses a clinic-scoped API. Staff permissions determine which actions the assistant can take.',
  'Sentry records a trace for each run. Versioned prompts are tested against more than 300 evaluation cases before release.'
];

for (const button of stages) {
  button.addEventListener('click', () => {
    for (const stage of stages) {
      stage.setAttribute('aria-pressed', String(stage === button));
    }
    description.textContent = explanations[Number(button.dataset.stage)];
  });
}
