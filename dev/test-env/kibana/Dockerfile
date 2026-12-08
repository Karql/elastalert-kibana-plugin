FROM docker.elastic.co/kibana/kibana:9.5.6

COPY ./plugins/elastalertKibanaPlugin-9.5.6.zip plugins/
RUN ./bin/kibana-plugin install file:////usr/share/kibana/plugins/elastalertKibanaPlugin-9.5.6.zip
